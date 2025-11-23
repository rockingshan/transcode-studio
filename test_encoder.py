import sys
sys.path.insert(0, 'c:/Users/shant/Documents/transcode-studio')

from app.schemas import Job, JobConfig, VideoSettings, AudioSettings, JobStatus
from fastapi.encoders import jsonable_encoder
import json

# Create a job
config = JobConfig(
    input_type="file",
    input_path="test.mp4",
    output_type="file",
    output_path="output.mp4",
    mode="transcode",
    video=VideoSettings(codec="libx264"),
    audio=AudioSettings(codec="aac")
)

job = Job(name="Test", config=config, status=JobStatus.RUNNING)

print("Job object:")
print(job)

print("\nTrying jsonable_encoder...")
try:
    encoded = jsonable_encoder(job)
    print("Success!")
    print(json.dumps(encoded, indent=2))
except Exception as e:
    print(f"Error: {e}")
    import traceback
    traceback.print_exc()

print("\nTrying job.dict()...")
try:
    d = job.dict()
    print("Success!")
    print(json.dumps(d, default=str, indent=2))
except Exception as e:
    print(f"Error: {e}")
    import traceback
    traceback.print_exc()
