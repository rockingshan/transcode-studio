import asyncio
import sys
import traceback
sys.path.insert(0, 'c:/Users/shant/Documents/transcode-studio')

from app.schemas import Job, JobConfig, VideoSettings, AudioSettings
from app.services.job_manager import job_manager
from app.core.config import settings

async def test_direct():
    print(f"ENGINE_BINARY: {settings.ENGINE_BINARY}")
    
    # Create a simple job
    config = JobConfig(
        input_type="file",
        input_path="D:/NextCloud/Data/shantanu/files/InstantUpload/Camera/VID_20251109_203944598.mp4",
        output_type="file",
        output_path="C:/Users/shant/Documents/transcode-studio/output/direct_test.mp4",
        mode="transcode",
        video=VideoSettings(codec="libx264", bitrate="1500k", preset="medium"),
        audio=AudioSettings(codec="aac", bitrate="128k")
    )
    
    job = Job(name="Direct Test Job", config=config)
    
    print(f"Creating job: {job.id}")
    try:
        created_job = job_manager.create_job(job)
        print(f"Job created: {created_job.id}")
    except Exception as e:
        print(f"Error creating job: {e}")
        traceback.print_exc()
        return
    
    print(f"Starting job: {created_job.id}")
    try:
        await job_manager.start_job(created_job.id)
        print("Job started successfully!")
        
        # Wait a bit
        await asyncio.sleep(5)
        
        # Check status
        job_status = job_manager.get_job(created_job.id)
        print(f"Job status: {job_status.status}")
        
    except Exception as e:
        print(f"Error starting job: {e}")
        traceback.print_exc()

if __name__ == "__main__":
    asyncio.run(test_direct())
