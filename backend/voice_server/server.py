"""
Local Voice Microservice for EasyTalk AI Tutor
- STT: Faster Whisper (POST /stt)
- TTS: Kokoro TTS (POST /tts)
"""

from __future__ import annotations

import io
import os
import asyncio
import threading
import av
from typing import Optional

import numpy as np
import soundfile as sf
from fastapi import FastAPI, File, Form, HTTPException, Request, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response, StreamingResponse
from pydantic import BaseModel

app = FastAPI(title="EasyTalk Local Voice Server", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

WHISPER_MODEL_SIZE = os.getenv("FASTER_WHISPER_MODEL", "base")
WHISPER_DEVICE = os.getenv("FASTER_WHISPER_DEVICE", "cpu")
WHISPER_COMPUTE = os.getenv("FASTER_WHISPER_COMPUTE", "int8")

_whisper_model = None
_speech_lock = threading.Lock()
_kokoro_onnx = None
_piper_voices: dict[str, object] = {}
BASE_DIR = os.path.dirname(__file__)
KOKORO_MODELS_DIR = os.getenv("KOKORO_MODELS_DIR", os.path.join(BASE_DIR, "kokoro_models"))
PIPER_MODELS_DIR = os.getenv("PIPER_MODELS_DIR", os.path.join(BASE_DIR, "piper_models"))


def get_whisper():
    global _whisper_model
    if _whisper_model is None:
        from faster_whisper import WhisperModel

        options = dict(device=WHISPER_DEVICE, compute_type=WHISPER_COMPUTE)
        try:
            _whisper_model = WhisperModel(WHISPER_MODEL_SIZE, local_files_only=True, **options)
        except FileNotFoundError:
            _whisper_model = WhisperModel(WHISPER_MODEL_SIZE, **options)
    return _whisper_model


# Kokoro lang + default voice per EasyTalk locale
KOKORO_VOICE_MAP: dict[str, tuple[str, str]] = {
    "en-US": ("en-us", "af_heart"),
    "en-GB": ("en-gb", "bf_emma"),
    "en-AU": ("en-gb", "bf_emma"),
    "en-CA": ("en-us", "af_heart"),
    "en-IE": ("en-gb", "bf_emma"),
    "en-NZ": ("en-gb", "bf_emma"),
    "es-ES": ("es", "ef_dora"),
    "fr-FR": ("fr-fr", "ff_siwis"),
}


# Piper TTS voice model names per locale (for languages not in Kokoro, e.g. Turkish, German, Arabic)
PIPER_VOICE_MAP: dict[str, str] = {
    "tr-TR": os.getenv("PIPER_VOICE_TR", "tr_TR-dfki-medium"),
    "de-DE": os.getenv("PIPER_VOICE_DE", "de_DE-thorsten-medium"),
    "ar-SA": os.getenv("PIPER_VOICE_AR", "ar_JO-kareem-medium"),
    "es-ES": os.getenv("PIPER_VOICE_ES", "es_ES-davefx-medium"),
    "fr-FR": os.getenv("PIPER_VOICE_FR", "fr_FR-siwis-medium"),
    "en-US": os.getenv("PIPER_VOICE_EN_US", "en_US-lessac-medium"),
    "en-GB": os.getenv("PIPER_VOICE_EN_GB", "en_GB-alba-medium"),
}


EDGE_VOICE_MAP: dict[str, str] = {
    "tr-TR": os.getenv("EDGE_VOICE_TR", "tr-TR-EmelNeural"),
    "de-DE": os.getenv("EDGE_VOICE_DE", "de-DE-KatjaNeural"),
    "ar-SA": os.getenv("EDGE_VOICE_AR", "ar-SA-ZariyahNeural"),
}


async def synthesize_edge_mp3(text: str, locale: str, speed: float) -> Optional[bytes]:
    voice_name = EDGE_VOICE_MAP.get(locale)
    if not voice_name:
        base = locale.split("-")[0].lower()
        for k, v in EDGE_VOICE_MAP.items():
            if k.split("-")[0].lower() == base:
                voice_name = v
                break
    if not voice_name:
        return None
    try:
        import edge_tts

        pct = int(round((max(0.5, min(1.5, speed)) - 1.0) * 100))
        rate_str = f"{pct:+d}%"
        communicate = edge_tts.Communicate(text, voice_name, rate=rate_str)
        buf = io.BytesIO()
        async for chunk in communicate.stream():
            if chunk.get("type") == "audio":
                buf.write(chunk["data"])
        data = buf.getvalue()
        return data if data else None
    except Exception:
        return None


def get_kokoro_onnx():
    global _kokoro_onnx
    if _kokoro_onnx is None:
        import urllib.request
        from kokoro_onnx import Kokoro

        os.makedirs(KOKORO_MODELS_DIR, exist_ok=True)
        model_path = os.path.join(KOKORO_MODELS_DIR, "kokoro-v1.0.onnx")
        voices_path = os.path.join(KOKORO_MODELS_DIR, "voices-v1.0.bin")

        if not os.path.exists(model_path):
            urllib.request.urlretrieve(
                "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx",
                model_path,
            )
        if not os.path.exists(voices_path):
            urllib.request.urlretrieve(
                "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin",
                voices_path,
            )
        _kokoro_onnx = Kokoro(model_path, voices_path)
    return _kokoro_onnx


def synthesize_piper_wav(text: str, locale: str, speed: float) -> bytes:
    model_name = PIPER_VOICE_MAP.get(locale)
    if not model_name:
        base = locale.split("-")[0].lower()
        for k, v in PIPER_VOICE_MAP.items():
            if k.split("-")[0].lower() == base:
                model_name = v
                break
    if not model_name:
        raise HTTPException(
            status_code=422,
            detail=f"No Piper or Kokoro voice configured for locale {locale}",
        )

    onnx_path = os.path.join(PIPER_MODELS_DIR, f"{model_name}.onnx")
    if not os.path.exists(onnx_path):
        raise HTTPException(
            status_code=422,
            detail=f"Piper model '{model_name}.onnx' not found in {PIPER_MODELS_DIR}",
        )

    if model_name not in _piper_voices:
        from piper_tts.voice import PiperVoice

        _piper_voices[model_name] = PiperVoice.load(onnx_path)

    from piper_tts.config import SynthesisConfig

    voice = _piper_voices[model_name]
    buf = io.BytesIO()
    import wave

    syn_cfg = SynthesisConfig(length_scale=max(0.6, min(1.6, 1.0 / speed)))
    with wave.open(buf, "wb") as wav_file:
        voice.synthesize_wav(text, wav_file, syn_config=syn_cfg)
    return buf.getvalue()


class TtsRequest(BaseModel):
    text: str
    locale: str = "en-US"
    speed: float = 1.0
    voice: Optional[str] = None


@app.get("/")
def root_status():
    return {
        "ok": True,
        "service": "EasyTalk AI Live Tunnel Gateway",
        "instructions": "Paste this tunnel URL into your Vercel site -> Profile -> Live Tunnel (or append ?tunnel=<THIS_URL> to your Vercel URL).",
    }


@app.get("/health")
def health():
    return {
        "ok": True,
        "whisper_model": WHISPER_MODEL_SIZE,
        "kokoro_locales": list(KOKORO_VOICE_MAP.keys()),
    }


def transcribe_audio(data: bytes, language: Optional[str]):
    # Decode once, avoiding the removed PyAV metadata_errors option in Whisper's file reader.
    with av.open(io.BytesIO(data), mode="r", options={"protocol_whitelist": "pipe"}) as container:
        resampler = av.AudioResampler(format="fltp", layout="mono", rate=16000)
        frames = []
        length = 0
        for frame in container.decode(audio=0):
            for chunk in resampler.resample(frame):
                length += chunk.samples
                if length > 16000 * 65:
                    raise HTTPException(status_code=413, detail="Audio too long")
                frames.append(chunk.to_ndarray().ravel())
        frames.extend(chunk.to_ndarray().ravel() for chunk in resampler.resample(None))
    if not frames:
        raise HTTPException(status_code=422, detail="No audio frames")
    with _speech_lock:
        segments, info = get_whisper().transcribe(
            np.concatenate(frames), language=language, vad_filter=True,
            vad_parameters={"min_silence_duration_ms": 500},
            condition_on_previous_text=False, beam_size=5,
        )
        return {"text": " ".join(seg.text.strip() for seg in segments).strip(),
                "language": info.language}


@app.post("/stt")
async def speech_to_text(
    audio: UploadFile = File(...),
    language: Optional[str] = Form(default=None),
):
    data = await audio.read()
    if not data:
        raise HTTPException(status_code=400, detail="Empty audio upload")

    lang_hint = language.split("-")[0].lower() if language else None
    try:
        return await asyncio.to_thread(transcribe_audio, data, lang_hint)
    except av.error.InvalidDataError as exc:
        raise HTTPException(status_code=422, detail="Unreadable audio") from exc
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"STT failed: {exc}") from exc


@app.post("/tts")
async def text_to_speech(req: TtsRequest):
    clean = req.text.strip()
    if not clean:
        raise HTTPException(status_code=400, detail="Empty text")

    mapping = KOKORO_VOICE_MAP.get(req.locale)
    if not mapping:
        base = req.locale.split("-")[0].lower()
        if base == "en":
            mapping = KOKORO_VOICE_MAP["en-US"]
        elif base == "es":
            mapping = KOKORO_VOICE_MAP["es-ES"]
        elif base == "fr":
            mapping = KOKORO_VOICE_MAP["fr-FR"]

    if not mapping:
        edge_mp3 = await synthesize_edge_mp3(clean, req.locale, float(req.speed or 1.0))
        if edge_mp3:
            return Response(content=edge_mp3, media_type="audio/mpeg")
        wav_bytes = synthesize_piper_wav(clean, req.locale, float(req.speed or 1.0))
        return Response(content=wav_bytes, media_type="audio/wav")

    lang_code, default_voice = mapping
    voice = req.voice or default_voice
    speed = max(0.5, min(1.5, float(req.speed or 1.0)))

    try:
        kokoro = get_kokoro_onnx()
        waveform, sr = kokoro.create(clean, voice=voice, speed=speed, lang=lang_code)
        buf = io.BytesIO()
        sf.write(buf, waveform, sr, format="WAV")
        return Response(content=buf.getvalue(), media_type="audio/wav")
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"TTS failed: {exc}") from exc


# --- Unified Async Tunnel Gateway (for single Cloudflare Tunnel -> Voice + Ollama + Laravel) ---
OLLAMA_ORIGIN = os.getenv("OLLAMA_URL", "http://127.0.0.1:11434").rstrip("/")
LARAVEL_ORIGIN = os.getenv("LARAVEL_URL", "http://127.0.0.1:8090").rstrip("/")


@app.get("/api/voice/health")
def api_voice_health():
    return health()


@app.post("/api/voice/stt")
async def api_voice_stt(
    audio: UploadFile = File(...),
    language: Optional[str] = Form(default=None),
):
    return await speech_to_text(audio=audio, language=language)


@app.post("/api/voice/tts")
async def api_voice_tts(req: TtsRequest):
    return await text_to_speech(req)


@app.api_route("/api/ollama/{subpath:path}", methods=["GET", "POST"])
async def proxy_ollama(subpath: str, request: Request):
    import aiohttp

    body = await request.body()
    target = f"{OLLAMA_ORIGIN}/{subpath}"

    async def stream_chunks():
        timeout = aiohttp.ClientTimeout(total=180)
        async with aiohttp.ClientSession(timeout=timeout) as session:
            async with session.request(
                request.method,
                target,
                data=body if body else None,
                headers={"Content-Type": "application/json"},
            ) as resp:
                async for chunk in resp.content.iter_any():
                    yield chunk

    return StreamingResponse(stream_chunks(), media_type="application/x-ndjson")


@app.api_route("/api/{subpath:path}", methods=["GET", "POST", "PUT", "DELETE", "PATCH"])
async def proxy_laravel(subpath: str, request: Request):
    import aiohttp

    body = await request.body()
    qs = request.url.query
    target = f"{LARAVEL_ORIGIN}/api/{subpath}" + (f"?{qs}" if qs else "")
    fwd_headers = {
        k: v
        for k, v in request.headers.items()
        if k.lower() in ("authorization", "content-type", "accept")
    }
    timeout = aiohttp.ClientTimeout(total=30)
    async with aiohttp.ClientSession(timeout=timeout) as session:
        async with session.request(
            request.method,
            target,
            data=body if body else None,
            headers=fwd_headers,
        ) as resp:
            resp_bytes = await resp.read()
            ctype = resp.headers.get("Content-Type", "application/json")
            return Response(content=resp_bytes, status_code=resp.status, media_type=ctype)
