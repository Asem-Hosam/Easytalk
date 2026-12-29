# EasyTalk — AI Tutor & Voice Architecture

Complete technical documentation of the local LLM, Speech-to-Text (STT) and Text-to-Speech (TTS) libraries, and how they connect across the frontend and local voice server.

---

## 1. Local LLM (Ollama)

| Setting | Value / Details |
| --- | --- |
| **Server** | Ollama (`http://localhost:11434`) |
| **Model** | `qwen3:4b-instruct` |
| **Endpoint** | `POST /api/chat` (via Vite proxy: `/ollama/api/chat`) |
| **Options** | `stream: true`, `num_ctx: 4096`, `temperature: 0.7`, `num_predict: 200` |
| **Client Module** | `frontend/src/lib/ollamaTutor.ts` |

### How It Works
- `buildSystemPrompt` in `src/lib/ollamaTutor.ts` injects:
  - Target learning language (`targetLanguage`, `targetLocale`)
  - Learner native/explanation language (`nativeLanguage`)
  - Learner proficiency level (`proficiencyLevel` from `localStorage` `"level"`)
  - Active conversation scenario (`scenario.title`, `scenario.role`, `scenario.intro`)
- Maintains conversation history (up to the last 12 messages) and sends it with each new user message.
- Streams NDJSON tokens in real time using a two-line format:
  - `REPLY:` in the target language (displayed in the chat bubble and sent sentence-by-sentence to TTS).
  - `TRANSLATION:` in the learner's native language (displayed below the reply, never spoken aloud).
- If the model omits `TRANSLATION:`, a fast non-streaming fallback translation request runs automatically so every AI reply includes its meaning underneath.

---

## 2. Audio & Speech Libraries (STT & TTS)

### A. Speech-to-Text (STT)
1. **Faster Whisper (`faster-whisper>=1.1.0`)** — in `backend/voice_server/server.py` (`POST /stt`):
   - Uses the `base` model (`compute_type="int8"`, `vad_filter=True`).
   - Receives recorded `MediaRecorder` audio from the browser along with the target language hint.
2. **Browser / On-Device Fallback** — in `frontend/src/lib/dictation.ts`:
   - `window.SpeechRecognition` / `webkitSpeechRecognition`
   - Or `@huggingface/transformers` (`frontend/src/lib/transcribe.worker.ts`) when the Python voice server or Web Speech API is unavailable.

### B. Text-to-Speech (TTS)
Handled by `backend/voice_server/server.py` (`POST /tts`), `frontend/src/lib/voicePipeline.ts`, and `frontend/src/lib/pronunciation.ts`:

1. **Kokoro ONNX (`kokoro-onnx>=0.4.0`)** — for Kokoro-supported locales:
   - `en-US`, `en-CA` → `af_heart`
   - `en-GB`, `en-AU`, `en-IE`, `en-NZ` → `bf_emma`
   - `es-ES` → `ef_dora`
   - `fr-FR` → `ff_siwis`
   - Model files are auto-downloaded into `voice_server/kokoro_models/` (`kokoro-v1.0.onnx`, `voices-v1.0.bin`).
2. **Edge TTS (`edge-tts>=7.0.0`)** — clear neural voices for locales not included in Kokoro:
   - Turkish `tr-TR` → `tr-TR-EmelNeural`
   - German `de-DE` → `de-DE-KatjaNeural`
   - Arabic `ar-SA` → `ar-SA-ZariyahNeural`
3. **Piper TTS (`piper-tts>=1.2.0`)** — offline local fallback when internet is unavailable:
   - Loads `.onnx` voice models from `voice_server/piper_models/` (e.g., `tr_TR-dfki-medium.onnx` for Turkish).
4. **Browser `window.speechSynthesis` & Lesson Audio** — in `src/lib/pronunciation.ts`:
   - Loads browser voices asynchronously via `voiceschanged` and selects only a matching native voice (`pickNativeVoice`) — never reading Turkish or other foreign-language text with an English voice.
   - Strips emojis before speaking (`stripEmojisForSpeech`).
   - Uses pre-recorded lesson clips (`trClips`, `frClips`, `esClips`, `deClips`) and `lookupEnglishPronunciation` for English vocabulary words.

---

## 3. Integration & Data Flow

### Environment Variables (`.env`)
```env
VITE_OLLAMA_URL=/ollama
VITE_OLLAMA_MODEL=qwen3:4b-instruct
VITE_VOICE_SERVER_URL=/voice-api
```

### Vite Dev Proxy (`vite.config.ts`)
- `/ollama` → `http://localhost:11434`
- `/voice-api` → `http://127.0.0.1:8010`

### End-to-End Voice Conversation Pipeline
1. User taps the microphone button in `AITutor.tsx` / `TutorVoiceMode.tsx`.
2. If the AI is currently speaking, `stopAllSpeech()` aborts the Ollama stream, clears the TTS queue, and waits `120ms` (echo-guard) before opening the microphone.
3. `startVoiceCapture` records audio with `echoCancellation`, `noiseSuppression`, and `autoGainControl`, while computing real-time input amplitude (`AnalyserNode`) to drive the orb (`TutorAvatar` & `AIVoiceVisualizer`).
4. Recorded audio is transcribed by Faster Whisper (`/voice-api/stt`) or the browser fallback.
5. The transcript is sent to Ollama (`/ollama/api/chat`) with conversation history and scenario context.
6. As each complete sentence streams in (`onSentence`), it is enqueued into `createTutorSpeaker` and spoken via Kokoro / Edge / Piper TTS while syncing output audio amplitude to the animated orb.

---

## 4. Local Startup Commands

1. **Start Ollama**:
   ```bash
   ollama serve
   ```
2. **Start the Python Voice Server** (inside `backend/voice_server/`):
   ```powershell
   .\.venv\Scripts\python.exe -m uvicorn server:app --host 127.0.0.1 --port 8010
   ```
3. **Start the Laravel 12 Backend** (inside `backend/`):
   ```powershell
   .\.php83\php.exe artisan serve --host=127.0.0.1 --port=8090
   ```
4. **Start the Frontend (Vite)** (inside `frontend/`):
   ```bash
   npm run dev
   ```
