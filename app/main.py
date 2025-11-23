from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
import os

from app.api import jobs, probe, presets, settings, advanced_params

app = FastAPI(title="TranscodeStudio", version="1.0.0")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(jobs.router, prefix="/api", tags=["jobs"])
app.include_router(probe.router, prefix="/api", tags=["probe"])
app.include_router(presets.router, prefix="/api", tags=["presets"])
app.include_router(settings.router, prefix="/api", tags=["settings"])
app.include_router(advanced_params.router, prefix="/api", tags=["advanced_params"])

# Static Files (Frontend)
static_dir = os.path.join(os.path.dirname(__file__), "..", "frontend", "dist")

if not os.path.exists(static_dir):
    os.makedirs(static_dir)

app.mount("/assets", StaticFiles(directory=os.path.join(static_dir, "assets"), html=True), name="assets")

@app.get("/{full_path:path}")
async def serve_spa(full_path: str):
    # If API request, let it fall through (handled by routers above? No, routers are checked first)
    # Actually, routers are checked in order. If I put this last, it catches everything else.
    # But I need to check if file exists in static, else serve index.html
    
    file_path = os.path.join(static_dir, full_path)
    if os.path.isfile(file_path):
        return FileResponse(file_path)
    
    # Fallback to index.html
    index_path = os.path.join(static_dir, "index.html")
    if os.path.exists(index_path):
        return FileResponse(index_path)
    
    return {"status": "Frontend not built", "path": full_path}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
