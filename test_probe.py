import asyncio
import json

async def test_probe():
    ffprobe = "c:/Users/shant/Documents/transcode-studio/bin/mock_ffprobe.bat"
    cmd = [
        ffprobe,
        "-v", "quiet",
        "-print_format", "json",
        "-show_format",
        "-show_streams",
        "dummy.mp4"
    ]
    
    print(f"Running command: {' '.join(cmd)}")
    
    process = await asyncio.create_subprocess_exec(
        *cmd,
        stdout=asyncio.subprocess.PIPE,
        stderr=asyncio.subprocess.PIPE
    )
    stdout, stderr = await process.communicate()
    
    print(f"Return code: {process.returncode}")
    print(f"Stdout: {stdout.decode()}")
    print(f"Stderr: {stderr.decode()}")
    
    try:
        result = json.loads(stdout.decode())
        print("Successfully parsed JSON!")
        print(json.dumps(result, indent=2))
    except json.JSONDecodeError as e:
        print(f"JSON decode error: {e}")

if __name__ == "__main__":
    asyncio.run(test_probe())
