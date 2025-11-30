param(
    [string]$PhpPath
)

# start-all.ps1
# Starts PHP built-in backend and the Vite frontend, then opens the browser.

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Definition
Set-Location $scriptDir

Write-Host "Working directory: $scriptDir"

# Locate PHP
if ($PhpPath) {
    if (-not (Test-Path $PhpPath)) {
        Write-Host "Provided php path '$PhpPath' not found." -ForegroundColor Red
        exit 1
    }
    $php = $PhpPath
} else {
    $phpCmd = Get-Command php -ErrorAction SilentlyContinue
    if ($phpCmd) { $php = $phpCmd.Path }
    else {
        $candidates = @('C:\xampp\php\php.exe','C:\Ramm\xampp\php\php.exe','C:\Program Files\PHP\php.exe','C:\php\php.exe')
        $php = $candidates | Where-Object { Test-Path $_ } | Select-Object -First 1
    }
}

if (-not $php) {
    Write-Host "PHP executable not found. Install PHP or provide -PhpPath 'C:\path\to\php.exe'" -ForegroundColor Red
    exit 1
}

# Start backend (koki-api)
$backendScript = Join-Path $scriptDir 'backend\koki-api\start-api.ps1'
if (-not (Test-Path $backendScript)) {
    Write-Host "Backend start script not found: $backendScript" -ForegroundColor Red
    exit 1
}

Write-Host "Starting backend using PHP: $php" -ForegroundColor Green
$backendArgs = "-NoProfile -ExecutionPolicy Bypass -File `"$backendScript`" -PhpPath `"$php`""
$backendProc = Start-Process -FilePath 'powershell' -ArgumentList $backendArgs -PassThru
Write-Host "Backend started (PID $($backendProc.Id)). Waiting for it to become responsive..." -ForegroundColor Green

Start-Sleep -Seconds 2

# Start frontend (Vite)
$frontendDir = $scriptDir
Write-Host "Starting frontend (npm run dev) in: $frontendDir" -ForegroundColor Green
$frontArgs = "-NoProfile -ExecutionPolicy Bypass -Command `"cd `"$frontendDir`"; npm run dev`""
$frontProc = Start-Process -FilePath 'powershell' -ArgumentList $frontArgs -PassThru

Start-Sleep -Seconds 3

# Open browser to Vite default URL
$frontendUrl = 'http://localhost:5173'
Write-Host "Opening browser at $frontendUrl" -ForegroundColor Cyan
Start-Process $frontendUrl

Write-Host "Started backend PID $($backendProc.Id) and frontend PID $($frontProc.Id)." -ForegroundColor Green
Write-Host "To stop them, run: Stop-Process -Id $($backendProc.Id) -Force; Stop-Process -Id $($frontProc.Id) -Force" -ForegroundColor Yellow

exit 0
