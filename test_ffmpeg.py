import subprocess
import asyncio

async def test_ffmpeg():
    cmd = [
        "C:/ffmpeg/bin/ffmpeg.exe",
        "-version"
    ]
    
    print(f"Running: {' '.join(cmd)}")
    
    try:
        process = await asyncio.create_subprocess_exec(
            *cmd,
            stdout=asyncio.subprocess.PIPE,
            stderr=asyncio.subprocess.PIPE
        )
        stdout, stderr = await process.communicate()
        
        print(f"Return code: {process.returncode}")
        print(f"Stdout:\n{stdout.decode()}")
        print(f"Stderr:\n{stderr.decode()}")
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    asyncio.run(test_ffmpeg())
