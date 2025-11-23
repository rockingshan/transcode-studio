from fastapi import APIRouter, HTTPException, WebSocket, WebSocketDisconnect
from typing import List
from app.schemas import Job, JobConfig
from app.services.job_manager import job_manager
from app.services.websocket_streamer import manager

router = APIRouter()

@router.get("/jobs", response_model=List[Job])
async def list_jobs():
    return job_manager.list_jobs()

@router.post("/jobs/create", response_model=Job)
async def create_job(job: Job):
    return job_manager.create_job(job)

@router.get("/jobs/{job_id}", response_model=Job)
async def get_job(job_id: str):
    job = job_manager.get_job(job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    return job

@router.post("/jobs/start/{job_id}")
async def start_job(job_id: str):
    import sys
    print(f"[API] Received request to start job: {job_id}", flush=True)
    sys.stdout.flush()
    try:
        print(f"[API] Calling job_manager.start_job({job_id})", flush=True)
        sys.stdout.flush()
        await job_manager.start_job(job_id)
        print(f"[API] Job {job_id} started successfully", flush=True)
        sys.stdout.flush()
        return {"status": "started"}
    except ValueError as e:
        print(f"[API] ValueError: {e}", flush=True)
        sys.stdout.flush()
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        print(f"[API] Exception type: {type(e).__name__}", flush=True)
        print(f"[API] Exception message: {str(e)}", flush=True)
        sys.stdout.flush()
        import traceback
        traceback.print_exc()
        sys.stdout.flush()
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/jobs/stop/{job_id}")
async def stop_job(job_id: str):
    try:
        await job_manager.stop_job(job_id)
        return {"status": "stopped"}
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))

@router.delete("/jobs/delete/{job_id}")
async def delete_job(job_id: str):
    await job_manager.delete_job(job_id)
    return {"status": "deleted"}

@router.websocket("/ws/jobs/{job_id}/logs")
async def websocket_logs(websocket: WebSocket, job_id: str):
    await manager.connect(websocket, job_id)
    try:
        while True:
            await websocket.receive_text() # Keep connection open
    except WebSocketDisconnect:
        manager.disconnect(websocket, job_id)

@router.websocket("/ws/events")
async def websocket_events(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(websocket)
