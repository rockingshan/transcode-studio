from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from enum import Enum
import uuid
from datetime import datetime

class JobStatus(str, Enum):
    QUEUED = "queued"
    RUNNING = "running"
    STOPPED = "stopped"
    COMPLETED = "completed"
    FAILED = "failed"

class VideoSettings(BaseModel):
    codec: str = "libx264"
    bitrate: Optional[str] = None
    preset: Optional[str] = "medium"
    fps: Optional[int] = None
    resolution: Optional[str] = None
    gop: Optional[int] = None
    profile: Optional[str] = None
    tune: Optional[str] = None

class AudioSettings(BaseModel):
    codec: str = "aac"
    bitrate: Optional[str] = "128k"
    channels: Optional[int] = 2
    sample_rate: Optional[int] = 44100

class JobConfig(BaseModel):
    input_type: str # udp, hls, file
    input_path: str
    output_type: str # udp, hls, file
    output_path: str
    mode: str = "transcode" # transcode, copy
    video: Optional[VideoSettings] = None
    audio: Optional[AudioSettings] = None
    advanced_params: Dict[str, str] = Field(default_factory=dict)

class Job(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    status: JobStatus = JobStatus.QUEUED
    config: JobConfig
    created_at: datetime = Field(default_factory=datetime.now)
    error: Optional[str] = None
