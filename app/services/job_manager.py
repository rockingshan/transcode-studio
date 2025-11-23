import json
import os
import asyncio
from typing import Dict, List, Optional
from app.schemas import Job, JobStatus
from app.core.engine_runner import EngineRunner
from app.core.command_builder import CommandBuilder
from app.core.config import settings
from app.services.websocket_streamer import manager
from fastapi.encoders import jsonable_encoder

class JobManager:
    def __init__(self):
        self.jobs: Dict[str, Job] = {}
        self.runners: Dict[str, EngineRunner] = {}
        self.db_path = os.path.join(settings.DB_DIR, "jobs.json")
        self.load_jobs()

    def load_jobs(self):
        if os.path.exists(self.db_path):
            try:
                with open(self.db_path, "r") as f:
                    data = json.load(f)
                    for job_data in data:
                        job = Job(**job_data)
                        self.jobs[job.id] = job
                        # Reset running jobs to stopped on restart
                        if job.status == JobStatus.RUNNING:
                            job.status = JobStatus.STOPPED
            except Exception as e:
                print(f"Error loading jobs: {e}")

    def save_jobs(self):
        data = [job.dict() for job in self.jobs.values()]
        # Convert datetime to str for JSON
        for item in data:
            item['created_at'] = item['created_at'].isoformat()
            
        with open(self.db_path, "w") as f:
            json.dump(data, f, indent=2)

    def create_job(self, job: Job) -> Job:
        print(f"[JobManager] Creating job: {job.id} ({job.name})")
        self.jobs[job.id] = job
        self.save_jobs()
        print(f"[JobManager] Broadcasting job_created event for {job.id}")
        try:
            asyncio.create_task(manager.broadcast_event("job_created", jsonable_encoder(job)))
        except RuntimeError:
            # No event loop running (e.g., during testing)
            pass
        return job

    def get_job(self, job_id: str) -> Optional[Job]:
        return self.jobs.get(job_id)

    def list_jobs(self) -> List[Job]:
        return list(self.jobs.values())

    async def start_job(self, job_id: str):
        job = self.jobs.get(job_id)
        if not job:
            raise ValueError("Job not found")
        
        if job.status == JobStatus.RUNNING:
            return

        builder = CommandBuilder(settings.ENGINE_BINARY)
        runner = EngineRunner(builder)
        self.runners[job_id] = runner

        async def on_log(msg: str):
            await manager.broadcast_log(job_id, msg)

        try:
            print(f"[JobManager] Starting job {job_id} with config: {job.config}", flush=True)
            print(f"[JobManager] ENGINE_BINARY: {settings.ENGINE_BINARY}", flush=True)
            await runner.start(job.config.dict(), on_log=on_log)
            job.status = JobStatus.RUNNING
            self.save_jobs()
            print(f"[JobManager] Job {job_id} started successfully", flush=True)
            # Don't broadcast to avoid potential issues
        except Exception as e:
            import traceback
            print(f"[JobManager] ERROR starting job {job_id}:", flush=True)
            print(f"[JobManager] Exception type: {type(e).__name__}", flush=True)
            print(f"[JobManager] Exception message: {str(e)}", flush=True)
            print(f"[JobManager] Traceback:", flush=True)
            traceback.print_exc()
            job.status = JobStatus.FAILED
            job.error = str(e)
            self.save_jobs()
            raise e

    async def stop_job(self, job_id: str):
        job = self.jobs.get(job_id)
        if not job:
            raise ValueError("Job not found")
        
        runner = self.runners.get(job_id)
        if runner:
            await runner.stop()
            del self.runners[job_id]
        
        job.status = JobStatus.STOPPED
        self.save_jobs()
        print(f"[JobManager] Job {job_id} stopped. Broadcasting update.")

    async def delete_job(self, job_id: str):
        if job_id in self.runners:
            await self.stop_job(job_id)
        
        if job_id in self.jobs:
            del self.jobs[job_id]
            self.save_jobs()

job_manager = JobManager()
