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
    
    # 1. Try to find ffprobe next to configured ffmpeg binary
    if os.path.isabs(settings.ENGINE_BINARY):
        engine_dir = os.path.dirname(settings.ENGINE_BINARY)
        engine_name = os.path.basename(settings.ENGINE_BINARY)
        
        # Try to derive ffprobe name from ffmpeg name (e.g. mock_ffmpeg.bat -> mock_ffprobe.bat)
        if "ffmpeg" in engine_name.lower():
            probe_name = engine_name.lower().replace("ffmpeg", "ffprobe")
            potential_ffprobe = os.path.join(engine_dir, probe_name)
            if os.path.exists(potential_ffprobe):
                ffprobe = potential_ffprobe
        
        # Fallback to standard ffprobe.exe check if above didn't work
        if not ffprobe:
            potential_ffprobe = os.path.join(engine_dir, "ffprobe.exe" if os.name == 'nt' else "ffprobe")
            if os.path.exists(potential_ffprobe):
                ffprobe = potential_ffprobe
            
    # 2. Try PATH
    if not ffprobe:
        ffprobe = shutil.which("ffprobe")
        
    # 3. Fallback
    if not ffprobe:
        ffprobe = "ffprobe" # Hope for the best or let it fail with a clear error


    cmd = [
        ffprobe,
        "-v", "quiet",
        "-print_format", "json",
        "-show_format",
        "-show_streams",
        request.input_path
    ]

    try:
        process = await asyncio.create_subprocess_exec(
            *cmd,
            stdout=asyncio.subprocess.PIPE,
            stderr=asyncio.subprocess.PIPE
        )
        stdout, stderr = await process.communicate()
        
        if process.returncode != 0:
            raise Exception(stderr.decode())

        return json.loads(stdout.decode())
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Probe failed: {str(e)}")
