Write-Host "Building TranscodeStudio Frontend..."
$ErrorActionPreference = "Stop"

if (-not (Test-Path "frontend")) {
    Write-Error "Frontend directory not found."
    exit 1
}

Push-Location frontend
npm run build
Pop-Location

# Move to app/static
$StaticDir = "app\static"
if (Test-Path $StaticDir) {
    Remove-Item -Recurse -Force $StaticDir
}
New-Item -ItemType Directory -Force -Path $StaticDir | Out-Null

Copy-Item -Recurse -Force "frontend\dist\*" $StaticDir

Write-Host "Build complete. Frontend assets are in $StaticDir"
