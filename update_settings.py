import requests
import json

# Update settings to use real FFmpeg
settings = {
    "engine_binary": "C:/ffmpeg/bin/ffmpeg.exe",
    "default_interface": "0.0.0.0"
}

response = requests.post("http://localhost:8000/api/settings", json=settings)
print(f"Status: {response.status_code}")
print(f"Response: {response.json()}")

# Verify settings were updated
response = requests.get("http://localhost:8000/api/settings")
print(f"\nCurrent settings:")
print(json.dumps(response.json(), indent=2))
