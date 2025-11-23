from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional
import os
import json
import uuid
from app.core.config import settings
from app.schemas import JobConfig

router = APIRouter()

class Preset(BaseModel):
    id: str
    name: str
    description: Optional[str] = ""
    config: JobConfig

class PresetCreate(BaseModel):
    name: str
    description: Optional[str] = ""
    config: JobConfig

@router.get("/presets", response_model=List[Preset])
async def list_presets():
    presets = []
    if not os.path.exists(settings.PRESETS_DIR):
        return []
    
    for filename in os.listdir(settings.PRESETS_DIR):
        if filename.endswith(".json"):
            try:
                with open(os.path.join(settings.PRESETS_DIR, filename), "r") as f:
                    data = json.load(f)
                    presets.append(Preset(**data))
            except:
                pass
    return presets

@router.post("/presets", response_model=Preset)
async def create_preset(preset: PresetCreate):
    preset_id = str(uuid.uuid4())
    new_preset = Preset(id=preset_id, **preset.dict())
    
    file_path = os.path.join(settings.PRESETS_DIR, f"{preset_id}.json")
    with open(file_path, "w") as f:
        json.dump(new_preset.dict(), f, indent=2)
        
    return new_preset

@router.delete("/presets/{preset_id}")
async def delete_preset(preset_id: str):
    file_path = os.path.join(settings.PRESETS_DIR, f"{preset_id}.json")
    if os.path.exists(file_path):
        os.remove(file_path)
        return {"status": "deleted"}
    raise HTTPException(status_code=404, detail="Preset not found")
