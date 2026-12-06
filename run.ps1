$ErrorActionPreference = "Stop"

$Root = $PSScriptRoot
$Python = Join-Path $Root "backend\venv\Scripts\python.exe"
$Frontend = Join-Path $Root "frontend"

Write-Host "Starting ValuEdge..." -ForegroundColor Green

if (!(Test-Path $Python)) {
    throw "Backend Python environment not found."
}

if (!(Test-Path (Join-Path $Frontend "node_modules"))) {
    Write-Host "Installing frontend dependencies..."
    Push-Location $Frontend
    npm install
    Pop-Location
}

Write-Host "Running backend tests..."
& $Python -m pytest -q
if ($LASTEXITCODE -ne 0) { throw "Backend tests failed." }

Write-Host "Building frontend..."
Push-Location $Frontend
npm run build
if ($LASTEXITCODE -ne 0) { throw "Frontend build failed." }
Pop-Location

Write-Host "Launching backend..."
Start-Process -FilePath $Python `
    -ArgumentList @("-m", "uvicorn", "main:app", "--app-dir", "src", "--host", "127.0.0.1", "--port", "8000") `
    -WorkingDirectory $Root

Start-Sleep -Seconds 3

Write-Host "Launching frontend..."
Start-Process -FilePath "npm.cmd" `
    -ArgumentList @("run", "dev", "--", "--host", "127.0.0.1") `
    -WorkingDirectory $Frontend

Write-Host "ValuEdge started!" -ForegroundColor Green
Write-Host "Dashboard: http://localhost:5173"
Write-Host "API Docs:  http://localhost:8000/docs"
