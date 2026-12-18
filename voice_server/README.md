# EasyTalk Local AI & Voice Setup

## 1. Environment Variables
Configured in `.env` (copied from `.env.example`):

```env
VITE_OLLAMA_URL=/ollama
VITE_OLLAMA_MODEL=qwen3:4b-instruct
VITE_VOICE_SERVER_URL=/voice-api
```

Vite dev server proxies `/ollama` -> `http://localhost:11434` and `/voice-api` -> `http://127.0.0.1:8010`.

## 2. Ollama (Local LLM)
Ensure Ollama is running with `qwen3:4b-instruct`:

```bash
ollama pull qwen3:4b-instruct
ollama serve
```

## 3. Local Voice Server (Faster Whisper STT + Kokoro TTS)
Create a virtual environment and install dependencies:

```bash
cd voice_server
python -m venv .venv
# Windows PowerShell:
.\.venv\Scripts\Activate.ps1
# macOS/Linux:
# source .venv/bin/activate

pip install -r requirements.txt
```

Note: `kokoro` uses `espeak-ng` for phonemization on some systems (install `espeak-ng` if prompted).

Start the voice server on port `8010`:

```bash
uvicorn server:app --host 127.0.0.1 --port 8010
```

If the local voice server is not running (or for languages not supported by Kokoro such as Arabic, German, or Turkish), EasyTalk automatically falls back to browser-native SpeechRecognition / on-device Whisper and `window.speechSynthesis`.

## 4. Start EasyTalk Frontend

```bash
npm run dev
```
