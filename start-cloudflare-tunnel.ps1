# EasyTalk AI - Cloudflare Tunnel Launcher for Vercel Live Demo
# Exposes your local Ollama (qwen3:4b-instruct) + Voice Server + Laravel SQLite DB
# through a single secure HTTPS Cloudflare Quick Tunnel so your live Vercel deployment
# communicates directly with your local machine during the graduation demo!

param(
    [string]$VercelUrl = "https://easytalk-ai.vercel.app"
)

$ErrorActionPreference = "Continue"
$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $Root

if (Test-Path (Join-Path $Root "backend\.php83")) {
    $env:PATH = "$(Join-Path $Root 'backend\.php83');$env:PATH"
}

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "  EasyTalk AI - Cloudflare Tunnel for Vercel Live Demo    " -ForegroundColor Cyan
Write-Host "==========================================================" -ForegroundColor Cyan

# 1. Verify cloudflared is installed
if (-not (Get-Command cloudflared -ErrorAction SilentlyContinue)) {
    Write-Host "[!] 'cloudflared' is not installed." -ForegroundColor Red
    Write-Host "    Install it via:  winget install Cloudflare.cloudflared" -ForegroundColor Yellow
    exit 1
}

# 2. Ensure Ollama is running with CORS enabled
$env:OLLAMA_ORIGINS = "*"
try {
    $null = Invoke-RestMethod -Uri "http://127.0.0.1:11434/api/tags" -TimeoutSec 2
    Write-Host "[OK] Local Ollama (qwen3:4b-instruct) running on 127.0.0.1:11434" -ForegroundColor Green
    Start-Process -FilePath "powershell" -ArgumentList '-NoProfile -Command "Invoke-RestMethod -Uri http://127.0.0.1:11434/api/chat -Method Post -ContentType application/json -Body ''{\"model\":\"qwen3:4b-instruct\",\"messages\":[{\"role\":\"user\",\"content\":\"hi\"}],\"stream\":false,\"keep_alive\":\"30m\",\"options\":{\"num_ctx\":4096,\"num_predict\":1}}'' | Out-Null"' -WindowStyle Hidden
} catch {
    if (Get-Command ollama -ErrorAction SilentlyContinue) {
        Write-Host "[+] Starting Ollama with OLLAMA_ORIGINS=* ..." -ForegroundColor Yellow
        Start-Process -FilePath "ollama" -ArgumentList "serve" -WindowStyle Minimized
        Start-Sleep -Seconds 2
    } else {
        Write-Host "[!] Ollama is not running on port 11434!" -ForegroundColor Red
    }
}

# 3. Start Laravel 12 Backend on 127.0.0.1:8090 if not already listening
$PhpExe = Join-Path $Root "backend\.php83\php.exe"
if (-not (Test-Path $PhpExe)) {
    $SysPhp = Get-Command php -ErrorAction SilentlyContinue
    if ($SysPhp) { $PhpExe = $SysPhp.Source }
}

try {
    $null = Invoke-RestMethod -Uri "http://127.0.0.1:8090/api/health" -TimeoutSec 2
    Write-Host "[OK] Laravel 12 Backend already running on 127.0.0.1:8090" -ForegroundColor Green
} catch {
    if (Test-Path $PhpExe) {
        Write-Host "[+] Starting Laravel 12 Backend on 127.0.0.1:8090 ..." -ForegroundColor Green
        Start-Process -FilePath $PhpExe -ArgumentList "artisan serve --host=127.0.0.1 --port=8090" -WorkingDirectory "$Root\backend" -WindowStyle Minimized
        Start-Sleep -Seconds 2
    }
}

# 4. Start Async Voice + Gateway Server on 127.0.0.1:8010
$PyExe = Join-Path $Root "backend\voice_server\.venv\Scripts\python.exe"
$GatewayTarget = "http://127.0.0.1:8090"

if (Test-Path $PyExe) {
    try {
        $null = Invoke-RestMethod -Uri "http://127.0.0.1:8010/health" -TimeoutSec 2
        Write-Host "[OK] Async Voice & AI Gateway already running on 127.0.0.1:8010" -ForegroundColor Green
        $GatewayTarget = "http://127.0.0.1:8010"
    } catch {
        Write-Host "[+] Starting Async Voice & AI Gateway on 127.0.0.1:8010 ..." -ForegroundColor Green
        Start-Process -FilePath $PyExe -ArgumentList "-m uvicorn server:app --host 127.0.0.1 --port 8010" -WorkingDirectory "$Root\backend\voice_server" -WindowStyle Minimized
        Start-Sleep -Seconds 3
        $GatewayTarget = "http://127.0.0.1:8010"
    }
}

Write-Host ""
Write-Host "[+] Opening HTTPS Cloudflare Quick Tunnel -> $GatewayTarget ..." -ForegroundColor Cyan
Write-Host "    Keep this window open while recording your Vercel demo!" -ForegroundColor Yellow
Write-Host "    When the https://xxxx.trycloudflare.com URL appears below:" -ForegroundColor White
Write-Host "    -> Open:  $VercelUrl/?tunnel=https://YOUR-SUBDOMAIN.trycloudflare.com" -ForegroundColor Green
Write-Host "    -> (Or paste the https://....trycloudflare.com URL in Profile -> Live Tunnel)" -ForegroundColor Green
Write-Host ""

cloudflared tunnel --protocol http2 --edge-ip-version 4 --url $GatewayTarget
