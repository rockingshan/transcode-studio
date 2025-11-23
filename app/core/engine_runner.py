import asyncio
import logging
from typing import Optional, List, Callable
from .command_builder import CommandBuilder

logger = logging.getLogger(__name__)

class EngineRunner:
    def __init__(self, command_builder: CommandBuilder):
        self.builder = command_builder
        self.process: Optional[asyncio.subprocess.Process] = None
        self._on_log: Optional[Callable[[str], None]] = None

    async def start(self, job_config: dict, on_log: Optional[Callable[[str], None]] = None):
        if self.process and self.process.returncode is None:
            raise RuntimeError("Process already running")

        self._on_log = on_log
        cmd = self.builder.build_command(job_config)
        
        logger.info(f"Starting engine with command: {cmd}")
        
        self.process = await asyncio.create_subprocess_exec(
            *cmd,
            stdout=asyncio.subprocess.PIPE,
            stderr=asyncio.subprocess.PIPE
        )
        
        # Start reading logs in background
        asyncio.create_task(self._read_stream(self.process.stderr))
        asyncio.create_task(self._read_stream(self.process.stdout))

    async def stop(self):
        if self.process and self.process.returncode is None:
            self.process.terminate()
            try:
                await asyncio.wait_for(self.process.wait(), timeout=5.0)
            except asyncio.TimeoutError:
                self.process.kill()

    async def _read_stream(self, stream):
        while True:
            line = await stream.readline()
            if not line:
                break
            decoded = line.decode().strip()
            if decoded:
                logger.debug(f"Engine output: {decoded}")
                if self._on_log:
                    await self._on_log(decoded)

    @property
    def is_running(self):
        return self.process is not None and self.process.returncode is None
