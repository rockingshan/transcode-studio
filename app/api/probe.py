from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import asyncio
import json
import shutil

router = APIRouter()

class ProbeRequest(BaseModel):
    input_path: str

import os
from app.core.config import settings

@router.post("/probe")
async def probe_input(request: ProbeRequest):
    ffprobe = None
    
    print(f"[Probe] Probing input: {request.input_path}")
    print(f"[Probe] ENGINE_BINARY: {settings.ENGINE_BINARY}")
    
    # 1. Try to find ffprobe next to configured ffmpeg binary
    if os.path.isabs(settings.ENGINE_BINARY):
        engine_dir = os.path.dirname(settings.ENGINE_BINARY)
        engine_name = os.path.basename(settings.ENGINE_BINARY)
        
        # Try to derive ffprobe name from ffmpeg name (e.g. mock_ffmpeg.bat -> mock_ffprobe.bat)
        if "ffmpeg" in engine_name.lower():
            probe_name = engine_name.lower().replace("ffmpeg", "ffprobe")
            potential_ffprobe = os.path.join(engine_dir, probe_name)
            print(f"[Probe] Checking derived path: {potential_ffprobe}")
            if os.path.exists(potential_ffprobe):
                ffprobe = potential_ffprobe
                print(f"[Probe] Found ffprobe at: {ffprobe}")
        
        # Fallback to standard ffprobe.exe check if above didn't work
        if not ffprobe:
            potential_ffprobe = os.path.join(engine_dir, "ffprobe.exe" if os.name == 'nt' else "ffprobe")
            print(f"[Probe] Checking standard path: {potential_ffprobe}")
            if os.path.exists(potential_ffprobe):
                ffprobe = potential_ffprobe
                print(f"[Probe] Found ffprobe at: {ffprobe}")
            
    # 2. Try PATH
    if not ffprobe:
        ffprobe = shutil.which("ffprobe")
        if ffprobe:
            print(f"[Probe] Found ffprobe in PATH: {ffprobe}")
        
    # 3. Fallback
    if not ffprobe:
        ffprobe = "ffprobe" # Hope for the best or let it fail with a clear error
        print(f"[Probe] Using fallback: {ffprobe}")


    cmd = [
        ffprobe,
        "-v", "quiet",
        "-print_format", "json",
        "-show_format",
        "-show_streams",
        request.input_path
    ]
    
    print(f"[Probe] Running command: {' '.join(cmd)}")

    try:
        process = await asyncio.create_subprocess_exec(
            *cmd,
            stdout=asyncio.subprocess.PIPE,
            stderr=asyncio.subprocess.PIPE
        )
        stdout, stderr = await process.communicate()
        
        print(f"[Probe] Return code: {process.returncode}")
        print(f"[Probe] Stdout length: {len(stdout)}")
        print(f"[Probe] Stderr length: {len(stderr)}")
        
        if process.returncode != 0:
            error_msg = stderr.decode()
            print(f"[Probe] Error: {error_msg}")
            raise Exception(error_msg)

        result = json.loads(stdout.decode())
        print(f"[Probe] Successfully parsed JSON result")
        return result
    except json.JSONDecodeError as e:
        print(f"[Probe] JSON decode error: {str(e)}")
        print(f"[Probe] Raw stdout: {stdout.decode()}")
        raise HTTPException(status_code=500, detail=f"Probe failed: Invalid JSON output - {str(e)}")
    except Exception as e:
        print(f"[Probe] Exception: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Probe failed: {str(e)}")

