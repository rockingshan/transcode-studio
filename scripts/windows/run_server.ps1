Write-Host "Starting TranscodeStudio Server..."
$ErrorActionPreference = "Stop"

if (-not (Test-Path "venv")) {
    Write-Error "Virtual environment not found. Please run install.ps1 first."
    exit 1
}

$Env:PYTHONPATH = $PWD
.\venv\Scripts\python -m app.main
