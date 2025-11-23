import os
from pydantic import BaseModel
from typing import Optional

class Settings(BaseModel):
    APP_NAME: str = "TranscodeStudio"
    BASE_DIR: str = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    
    # Paths
    DB_DIR: str = os.path.join(BASE_DIR, "db")
    PRESETS_DIR: str = os.path.join(DB_DIR, "presets")
    LOGS_DIR: str = os.path.join(BASE_DIR, "..", "logs") # Store logs outside app dir
    
    # Engine
    ENGINE_BINARY: str = "ffmpeg" # Default to PATH
    
    # Network
    DEFAULT_INTERFACE: str = "0.0.0.0"

    def ensure_dirs(self):
        os.makedirs(self.DB_DIR, exist_ok=True)
        os.makedirs(self.PRESETS_DIR, exist_ok=True)
        os.makedirs(self.LOGS_DIR, exist_ok=True)
        self.load_settings()

    def load_settings(self):
        settings_path = os.path.join(self.DB_DIR, "settings.json")
        if os.path.exists(settings_path):
            try:
                import json
                with open(settings_path, "r") as f:
                    data = json.load(f)
                    if "engine_binary" in data:
                        self.ENGINE_BINARY = data["engine_binary"]
                    if "default_interface" in data:
                        self.DEFAULT_INTERFACE = data["default_interface"]
            except Exception as e:
                print(f"Error loading settings: {e}")

settings = Settings()
settings.ensure_dirs()
