from fastapi import APIRouter
from pydantic import BaseModel
from app.core.config import settings
import psutil

router = APIRouter()

class SystemSettings(BaseModel):
    engine_binary: str
    default_interface: str

@router.get("/settings")
async def get_settings():
    return {
        "engine_binary": settings.ENGINE_BINARY,
        "default_interface": settings.DEFAULT_INTERFACE,
        "interfaces": list(psutil.net_if_addrs().keys())
    }

@router.post("/settings")
async def update_settings(new_settings: SystemSettings):
    settings.ENGINE_BINARY = new_settings.engine_binary
    settings.DEFAULT_INTERFACE = new_settings.default_interface
    
    # Save to file
    import json
    import os
    settings_path = os.path.join(settings.DB_DIR, "settings.json")
    try:
        with open(settings_path, "w") as f:
            json.dump({
                "engine_binary": settings.ENGINE_BINARY,
                "default_interface": settings.DEFAULT_INTERFACE
            }, f, indent=2)
    except Exception as e:
        return {"status": "error", "message": str(e)}
        
    return {"status": "updated"}
