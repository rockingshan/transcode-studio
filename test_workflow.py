import requests
import json
import time
import subprocess

BASE_URL = "http://localhost:8000/api"

def test_complete_workflow():
    print("=" * 60)
    print("TRANSCODING WORKFLOW TEST")
    print("=" * 60)
    
    # Test 1: HLS Input
    print("\n[TEST 1] Creating job with HLS input...")
    hls_job = {
        "name": "HLS Test Job",
        "config": {
            "input_type": "hls",
            "input_path": "https://demo.unified-streaming.com/k8s/features/stable/video/tears-of-steel/tears-of-steel.ism/.m3u8",
            "output_type": "hls",
            "output_path": "C:/Users/shant/Documents/transcode-studio/output/hls_test/stream.m3u8",
            "mode": "transcode",
            "video": {
                "codec": "libx264",
                "bitrate": "2000k",
                "preset": "fast",
                "fps": 30
            },
            "audio": {
                "codec": "aac",
                "bitrate": "128k"
            },
            "advanced_params": {}
        }
    }
    
    response = requests.post(f"{BASE_URL}/jobs/create", json=hls_job)
    print(f"Status: {response.status_code}")
    if response.status_code == 200:
        job1 = response.json()
        print(f"Job created: {job1['id']} - {job1['name']}")
        job1_id = job1['id']
    else:
        print(f"Error: {response.text}")
        return
    
    # Test 2: File Input
    print("\n[TEST 2] Creating job with File input...")
    file_job = {
        "name": "File Test Job",
        "config": {
            "input_type": "file",
            "input_path": "D:/NextCloud/Data/shantanu/files/InstantUpload/Camera/VID_20251109_203944598.mp4",
            "output_type": "file",
            "output_path": "C:/Users/shant/Documents/transcode-studio/output/file_test.mp4",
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
    
    response = requests.post(f"{BASE_URL}/jobs/create", json=file_job)
    print(f"Status: {response.status_code}")
    if response.status_code == 200:
        job2 = response.json()
        print(f"Job created: {job2['id']} - {job2['name']}")
        job2_id = job2['id']
    else:
        print(f"Error: {response.text}")
        return
    
    # List all jobs
    print("\n[TEST 3] Listing all jobs...")
    response = requests.get(f"{BASE_URL}/jobs")
    jobs = response.json()
    print(f"Total jobs: {len(jobs)}")
    for job in jobs:
        print(f"  - {job['id']}: {job['name']} ({job['status']})")
    
    # Start the file job (shorter, easier to test)
    print(f"\n[TEST 4] Starting job: {job2_id}")
    response = requests.post(f"{BASE_URL}/jobs/start/{job2_id}")
    print(f"Status: {response.status_code}")
    if response.status_code != 200:
        print(f"Error: {response.text}")
        return
    
    # Monitor job status
    print("\n[TEST 5] Monitoring job status...")
    for i in range(10):
        time.sleep(2)
        response = requests.get(f"{BASE_URL}/jobs/{job2_id}")
        job = response.json()
        print(f"  [{i+1}] Status: {job['status']}")
        
        if job['status'] in ['completed', 'failed']:
            print(f"\nJob finished with status: {job['status']}")
            if job.get('error'):
                print(f"Error: {job['error']}")
            break
    
    # Check if ffmpeg process is running
    print("\n[TEST 6] Checking for FFmpeg process...")
    try:
        result = subprocess.run(
            ["powershell", "-Command", "Get-Process | Where-Object {$_.ProcessName -like '*ffmpeg*'} | Select-Object ProcessName, Id, CPU"],
            capture_output=True,
            text=True,
            timeout=5
        )
        if result.stdout.strip():
            print("FFmpeg processes found:")
            print(result.stdout)
        else:
            print("No FFmpeg processes running")
    except Exception as e:
        print(f"Error checking processes: {e}")
    
    # Check output file
    print("\n[TEST 7] Checking output file...")
    import os
    output_path = "C:/Users/shant/Documents/transcode-studio/output/file_test.mp4"
    if os.path.exists(output_path):
        size = os.path.getsize(output_path)
        print(f"✓ Output file exists: {output_path}")
        print(f"  Size: {size:,} bytes ({size/1024/1024:.2f} MB)")
    else:
        print(f"✗ Output file not found: {output_path}")
    
    print("\n" + "=" * 60)
    print("TEST COMPLETE")
    print("=" * 60)

if __name__ == "__main__":
    test_complete_workflow()
