Write-Host "Installing TranscodeStudio dependencies..."
$ErrorActionPreference = "Stop"

# Check Python
if (-not (Get-Command "python" -ErrorAction SilentlyContinue)) {
    Write-Error "Python is not installed."
    exit 1
}

# Create venv
if (-not (Test-Path "venv")) {
    Write-Host "Creating virtual environment..."
    python -m venv venv
}

# Install backend deps
Write-Host "Installing backend dependencies..."
.\venv\Scripts\pip install -r requirements.txt

# Install frontend deps
Write-Host "Installing frontend dependencies..."
if (Test-Path "frontend") {
    Push-Location frontend
    npm install
    Pop-Location
}

Write-Host "Installation complete."
