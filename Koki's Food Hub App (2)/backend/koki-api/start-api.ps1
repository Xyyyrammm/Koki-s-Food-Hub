<#
Start the PHP built-in server for the koki-api folder and verify endpoints.
Usage (PowerShell):
  .\start-api.ps1                 # starts server in background and tests endpoints
  .\start-api.ps1 -Foreground     # starts server in foreground (blocking)
  .\start-api.ps1 -PhpPath "C:\xampp\php\php.exe"

#>

param(
    [switch]$Foreground,
    [string]$PhpPath
)

# Set working directory to the script folder
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Definition
Set-Location $scriptDir

# ---- FIX: DO NOT USE $host (reserved variable) ----
$ServerHost = '127.0.0.1'
$Port = 8000

$BaseUrl = "http://${ServerHost}:$Port"
$Endpoints = @('/menu-items.php','/inventory.php','/orders.php')

Write-Host "Starting PHP server in: $scriptDir" -ForegroundColor Cyan

# ---- Fix: PHP path resolution ----
if ($PhpPath) {
    if (-not (Test-Path $PhpPath)) {
        Write-Host "Provided php path '$PhpPath' not found." -ForegroundColor Red
        exit 1
    }
    $PhpExecutable = $PhpPath
}
else {
    $phpCmd = Get-Command php -ErrorAction SilentlyContinue
    if (-not $phpCmd) {
        Write-Host "php not found on PATH. Install PHP or provide -PhpPath." -ForegroundColor Red
        Write-Host "Example: .\start-api.ps1 -PhpPath 'C:\\xampp\\php\\php.exe'" -ForegroundColor Yellow
        exit 1
    }
    $PhpExecutable = $phpCmd.Path
}

# ---- Check if port is in use ----
function Test-PortInUse($host, $port) {
    try {
        $tcp = New-Object System.Net.Sockets.TcpClient
        $async = $tcp.BeginConnect($host, $port, $null, $null)
        $wait = $async.AsyncWaitHandle.WaitOne(100)
        if (!$wait) { $tcp.Close(); return $false }
        $tcp.EndConnect($async)
        $tcp.Close()
        return $true
    } catch { return $false }
}

if (Test-PortInUse $ServerHost $Port) {
    Write-Host "Port $Port appears to be in use. Is another server running?" -ForegroundColor Yellow
}

# ---- FIX: Correct PHP argument string ----
$PhpArgs = "-S ${ServerHost}:$Port"

# ---- Start server (foreground or background) ----
if ($Foreground) {
    Write-Host "Starting PHP server in foreground:" -ForegroundColor Green
    Write-Host "$PhpExecutable $PhpArgs"
    & $PhpExecutable $PhpArgs
    exit 0
}
else {
    Write-Host "Starting PHP server in background..." -ForegroundColor Green
    $proc = Start-Process -FilePath $PhpExecutable -ArgumentList $PhpArgs -WorkingDirectory $scriptDir -PassThru
    Write-Host "PHP server started with PID $($proc.Id)" -ForegroundColor Green
}

# ---- Poll endpoints ----
$TimeoutSeconds = 15
$Start = Get-Date
$Ok = $false

while ((Get-Date) -lt $Start.AddSeconds($TimeoutSeconds)) {
    foreach ($ep in $Endpoints) {
        try {
            $url = "$BaseUrl$ep"
            $resp = Invoke-RestMethod -Uri $url -Method GET -ErrorAction Stop -TimeoutSec 5
            Write-Host "Endpoint $url responded:" -ForegroundColor Cyan
            $preview = $resp | ConvertTo-Json -Depth 1
            if ($preview.Length -gt 400) { $preview = $preview.Substring(0,400) + '...' }
            Write-Host $preview
            $Ok = $true
        } catch {}
    }
    if ($Ok) { break }
    Start-Sleep -Milliseconds 500
}

if ($Ok) {
    Write-Host "API is responding at $BaseUrl" -ForegroundColor Green
    if ($proc) {
        Write-Host "To stop server: Stop-Process -Id $($proc.Id)" -ForegroundColor Yellow
    }
    exit 0
}
else {
    Write-Host "Timed out waiting for API to respond." -ForegroundColor Red
    if ($proc) {
        Write-Host "Server PID: $($proc.Id)" -ForegroundColor Yellow
    }
    exit 2
}
