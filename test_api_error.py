import requests
import json

BASE_URL = "http://localhost:8000/api"

# Create a new test job
print("Creating a new test job...")
job_data = {
    "name": "UI Test Job",
    "config": {
        "input_type": "file",
        "input_path": "D:/NextCloud/Data/shantanu/files/InstantUpload/Camera/VID_20251109_203944598.mp4",
        "output_type": "file",
        "output_path": "C:/Users/shant/Documents/transcode-studio/output/ui_test.mp4",
        "mode": "transcode",
        "video": {
            "codec": "libx264",
            "bitrate": "1500k",
            "preset": "medium",
            "fps": 30
        },
        "audio": {
            "codec": "aac",
            "bitrate": "128k"
        },
        "advanced_params": {}
    }
}

response = requests.post(f"{BASE_URL}/jobs/create", json=job_data)
print(f"Create status: {response.status_code}")

if response.status_code == 200:
    job = response.json()
    job_id = job['id']
    print(f"Job created: {job_id}")
    
    # Try to start it
    print(f"\nStarting job {job_id}...")
    response = requests.post(f"{BASE_URL}/jobs/start/{job_id}")
    print(f"Start status: {response.status_code}")
    print(f"Response headers: {dict(response.headers)}")
    print(f"Response text: {response.text}")
    
    if response.status_code != 200:
        print("\n❌ Failed to start job via API")
        print("This is the bug we need to fix!")
else:
    print(f"Failed to create job: {response.text}")
