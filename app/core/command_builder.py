from typing import List, Dict, Any, Optional
import shlex

class CommandBuilder:
    """
    Constructs command line arguments for the media engine.
    Strictly avoids shell=True and validates inputs.
    """
    
    def __init__(self, binary_path: str):
        self.binary_path = binary_path

    def build_command(self, job_config: Dict[str, Any]) -> List[str]:
        """
        Builds the command list from a job configuration dictionary.
        """
        cmd = [self.binary_path]
        
        # Global flags
        cmd.extend(["-hide_banner", "-y"]) # Overwrite output, hide banner
        
        # Input
        input_type = job_config.get("input_type")
        input_path = job_config.get("input_path")
        
        if input_type == "udp":
            # Add UDP specific flags if needed (buffer size etc)
            cmd.extend(["-i", input_path])
        elif input_type == "hls":
            cmd.extend(["-i", input_path])
        elif input_type == "file":
             cmd.extend(["-re", "-i", input_path]) # -re for file simulation if needed, or just -i
        else:
            raise ValueError(f"Unknown input type: {input_type}")

        # Processing Mode
        mode = job_config.get("mode", "transcode")
        
        if mode == "copy":
            cmd.extend(["-c", "copy"])
        else:
            # Video
            video = job_config.get("video", {})
            if video:
                cmd.extend(["-c:v", video.get("codec", "libx264")])
                if video.get("bitrate"):
                    cmd.extend(["-b:v", video.get("bitrate")])
                if video.get("preset"):
                    cmd.extend(["-preset", video.get("preset")])
                # Add other video params...
            
            # Audio
            audio = job_config.get("audio", {})
            if audio:
                cmd.extend(["-c:a", audio.get("codec", "aac")])
                if audio.get("bitrate"):
                    cmd.extend(["-b:a", audio.get("bitrate")])
        
        # Output
        output_type = job_config.get("output_type")
        output_path = job_config.get("output_path")
        
        if output_type == "udp":
            cmd.extend(["-f", "mpegts", output_path])
        elif output_type == "hls":
            cmd.extend(["-f", "hls", "-hls_time", "4", "-hls_list_size", "5", output_path])
        elif output_type == "file":
            cmd.append(output_path)
            
        return cmd

    def validate_binary(self) -> bool:
        # TODO: Implement check if binary exists
        return True
