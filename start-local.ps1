# EasyTalk AI - One-Click Local Launcher (USB Flash Drive / Local Demo)
# Starts:
#   1. Ollama (qwen3:4b-instruct) on http://127.0.0.1:11434
#   2. Laravel 12 API + SQLite DB on http://127.0.0.1:8090
#   3. Python Voice Server (Faster Whisper + Kokoro/Edge/Piper TTS) on http://127.0.0.1:8010
#   4. React 19 Vite Frontend on http://localhost:5173

$ErrorActionPreference = "Continue"
$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $Root

if (Test-Path (Join-Path $Root "backend\.php83")) {
    $env:PATH = "$(Join-Path $Root 'backend\.php83');$env:PATH"
}

Write-Host "====================================================" -ForegroundColor Cyan
Write-Host "   EasyTalk AI - Graduation Project Local Launcher  " -ForegroundColor Cyan
Write-Host "====================================================" -ForegroundColor Cyan

# 1. Resolve PHP 8.2+ executable
$PhpExe = Join-Path $Root "backend\.php83\php.exe"
if (-not (Test-Path $PhpExe)) {
    $SysPhp = Get-Command php -ErrorAction SilentlyContinue
    if ($SysPhp) { $PhpExe = $SysPhp.Source }
}

if (-not (Test-Path $PhpExe)) {
    Write-Host "[!] PHP 8.2+ not found. Please install PHP 8.2+ or restore backend/.php83." -ForegroundColor Red
    exit 1
}

# 2. Ensure SQLite DB exists and is migrated
$DbFile = Join-Path $Root "backend\database\database.sqlite"
if (-not (Test-Path $DbFile)) {
    Write-Host "[+] Initializing portable SQLite database..." -ForegroundColor Yellow
    New-Item -ItemType File -Path $DbFile -Force | Out-Null
    Push-Location "$Root\backend"
    & $PhpExe artisan key:generate --force
    & $PhpExe artisan migrate --seed --force
    Pop-Location
}

# 3. Ensure Ollama is running with CORS allowed
$env:OLLAMA_ORIGINS = "*"
try {
    $null = Invoke-RestMethod -Uri "http://127.0.0.1:11434/api/tags" -TimeoutSec 2
    Write-Host "[OK] Ollama is already running on port 11434." -ForegroundColor Green
    Start-Process -FilePath "powershell" -ArgumentList '-NoProfile -Command "Invoke-RestMethod -Uri http://127.0.0.1:11434/api/chat -Method Post -ContentType application/json -Body ''{\"model\":\"qwen3:4b-instruct\",\"messages\":[{\"role\":\"user\",\"content\":\"hi\"}],\"stream\":false,\"keep_alive\":\"30m\",\"options\":{\"num_ctx\":4096,\"num_predict\":1}}'' | Out-Null"' -WindowStyle Hidden
} catch {
    if (Get-Command ollama -ErrorAction SilentlyContinue) {
        Write-Host "[+] Starting Ollama server (OLLAMA_ORIGINS=*)..." -ForegroundColor Yellow
        Start-Process -FilePath "ollama" -ArgumentList "serve" -WindowStyle Minimized
    } else {
        Write-Host "[i] Ollama CLI not detected; install Ollama and pull qwen3:4b-instruct for AI Tutor." -ForegroundColor DarkYellow
    }
}

# 4. Start Laravel 12 Backend on 127.0.0.1:8090
try {
    $null = Invoke-RestMethod -Uri "http://127.0.0.1:8090/api/health" -TimeoutSec 1
    Write-Host "[OK] Laravel 12 API is already running on http://127.0.0.1:8090" -ForegroundColor Green
} catch {
    Write-Host "[+] Starting Laravel 12 API on http://127.0.0.1:8090 ..." -ForegroundColor Green
    Start-Process -FilePath $PhpExe -ArgumentList "artisan serve --host=127.0.0.1 --port=8090" -WorkingDirectory "$Root\backend" -WindowStyle Minimized
}

# 5. Start Python Voice Server on 127.0.0.1:8010
$PyExe = Join-Path $Root "backend\voice_server\.venv\Scripts\python.exe"
if (Test-Path $PyExe) {
    try {
        $null = Invoke-RestMethod -Uri "http://127.0.0.1:8010/health" -TimeoutSec 1
        Write-Host "[OK] Local Voice Server is already running on http://127.0.0.1:8010" -ForegroundColor Green
    } catch {
        Write-Host "[+] Starting Local Voice Server (Faster Whisper + Kokoro/Edge TTS) on http://127.0.0.1:8010 ..." -ForegroundColor Green
        Start-Process -FilePath $PyExe -ArgumentList "-m uvicorn server:app --host 127.0.0.1 --port 8010" -WorkingDirectory "$Root\backend\voice_server" -WindowStyle Minimized
    }
} else {
    Write-Host "[i] Python voice_server/.venv not created yet - browser native TTS/STT fallback active." -ForegroundColor DarkYellow
}

# 6. Start Frontend Vite Dev Server
Write-Host "[+] Starting React Frontend on http://localhost:5173 ..." -ForegroundColor Cyan
Write-Host "    Demo Login: asem@easytalk.ai / password123" -ForegroundColor Magenta
Set-Location "$Root\frontend"
if (-not (Test-Path "node_modules")) {
    npm install
}
npm run dev
