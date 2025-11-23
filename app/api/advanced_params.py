from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Dict
import os
import json
from app.core.config import settings

router = APIRouter()

class AdvancedParam(BaseModel):
    key: str
    value: str
    description: str = ""

# File to store global advanced parameters
PARAMS_FILE = os.path.join(settings.DB_DIR, "advanced_params.json")

def load_params() -> List[AdvancedParam]:
    if not os.path.exists(PARAMS_FILE):
        return []
    try:
        with open(PARAMS_FILE, "r") as f:
            data = json.load(f)
            return [AdvancedParam(**item) for item in data]
    except:
        return []

def save_params(params: List[AdvancedParam]):
    with open(PARAMS_FILE, "w") as f:
        json.dump([p.dict() for p in params], f, indent=2)

@router.get("/advanced_params", response_model=List[AdvancedParam])
async def list_advanced_params():
    return load_params()

@router.post("/advanced_params", response_model=AdvancedParam)
async def create_advanced_param(param: AdvancedParam):
    params = load_params()
    # Check if key already exists
    if any(p.key == param.key for p in params):
        raise HTTPException(status_code=400, detail="Parameter key already exists")
    
    params.append(param)
    save_params(params)
    return param

@router.delete("/advanced_params/{key}")
async def delete_advanced_param(key: str):
    params = load_params()
    new_params = [p for p in params if p.key != key]
    if len(new_params) == len(params):
        raise HTTPException(status_code=404, detail="Parameter not found")
    
    save_params(new_params)
    return {"status": "deleted"}
