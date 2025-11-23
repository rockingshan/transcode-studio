@echo off
echo [MockFFmpeg] Starting transcoding...
echo [MockFFmpeg] Input: %*
echo frame= 1 fps=0.0 q=0.0 size= 0kB time=00:00:00.00 bitrate=N/A speed= N/A
timeout /t 1 >nul
echo frame= 30 fps=30.0 q=28.0 size= 100kB time=00:00:01.00 bitrate=800kbits/s speed=1.0x
timeout /t 1 >nul
echo frame= 60 fps=30.0 q=28.0 size= 200kB time=00:00:02.00 bitrate=800kbits/s speed=1.0x
timeout /t 1 >nul
echo frame= 90 fps=30.0 q=28.0 size= 300kB time=00:00:03.00 bitrate=800kbits/s speed=1.0x
echo [MockFFmpeg] Finished.
