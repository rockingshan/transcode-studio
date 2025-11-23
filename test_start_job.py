import requests
import json

BASE_URL = "http://localhost:8000/api"

# List jobs
response = requests.get(f"{BASE_URL}/jobs")
jobs = response.json()

print(f"Found {len(jobs)} jobs:")
for job in jobs:
    print(f"  - {job['id']}: {job['name']} ({job['status']})")

if jobs:
    # Start the first job
    job_id = jobs[-1]['id']  # Get the last job (most recent)
    print(f"\nStarting job: {job_id}")
    
    response = requests.post(f"{BASE_URL}/jobs/start/{job_id}")
    print(f"Status code: {response.status_code}")
    print(f"Response: {response.text}")
