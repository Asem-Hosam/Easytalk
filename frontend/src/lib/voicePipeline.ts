import { createDictation, type Recording } from "@/lib/dictation";
import { getVoiceBaseUrl, tutorHeaders } from "@/config/laravelRoutes";
import {
  normalizeTargetLocale,
  playPronunciation,
  stopPronunciation,
  stripEmojisForSpeech,
} from "@/lib/pronunciation";
import { locales } from "@/data";

let voiceServerHealthy: boolean | null = null;
let lastHealthCheck = 0;

async function isVoiceServerAvailable(): Promise<boolean> {
  const now = Date.now();
  if (voiceServerHealthy !== null && now - lastHealthCheck < 15000) {
    return voiceServerHealthy;
  }
  try {
    const res = await fetch(`${getVoiceBaseUrl()}/health`, {
      headers: tutorHeaders(getVoiceBaseUrl()),
      signal: AbortSignal.timeout?.(/^https?:/i.test(getVoiceBaseUrl()) ? 6000 : 1200),
    });
    voiceServerHealthy = res.ok;
  } catch {
    voiceServerHealthy = false;
  }
  lastHealthCheck = now;
  return voiceServerHealthy;
}

export interface VoiceCaptureEvents {
  handsFree?: boolean;
  locale: string;
  listening: () => void;
  partial: (text: string) => void;
  status: (message: string) => void;
  amplitude?: (level: number) => void;
  done: (text: string, seconds: number) => void;
  error: (message: string) => void;
}

function attachAmplitudeMonitor(
  stream: MediaStream,
  onAmplitude?: (level: number) => void,
  onPause?: () => void,
): () => void {
  if (!onAmplitude && !onPause) return () => {};
  let raf = 0;
  let ctx: AudioContext | null = null;
  try {
    ctx = new AudioContext();
    const source = ctx.createMediaStreamSource(stream);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 2048;
    source.connect(analyser);
    const data = new Float32Array(analyser.fftSize);
    void ctx.resume().catch(() => {});
    let voicedMs = 0;
    let lastVoice = 0;
    let noise = 0.003;
    let previous = performance.now();

    const tick = () => {
      analyser.getFloatTimeDomainData(data);
      let sum = 0;
      for (let i = 0; i < data.length; i++) {
        const v = data[i];
        sum += v * v;
      }
      const rms = Math.sqrt(sum / data.length);
      const level = Math.min(1, Math.max(0.08, rms * 4.5));
      onAmplitude?.(level);
      const now = performance.now();
      if (rms > Math.max(0.011, noise * 3)) {
        if (now - lastVoice > 250 && voicedMs < 150) voicedMs = 0;
        voicedMs += Math.min(50, now - previous);
        lastVoice = now;
      } else {
        noise = Math.min(0.015, noise * 0.96 + rms * 0.04);
      }
      previous = now;
      if (onPause && voicedMs >= 150 && now - lastVoice >= 1050) {
        onPause();
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  } catch {
    return () => {};
  }

  return () => {
    cancelAnimationFrame(raf);
    onAmplitude?.(0);
    ctx?.close().catch(() => {});
  };
}

export function startVoiceCapture(
  fallbackDictation: ReturnType<typeof createDictation>,
  events: VoiceCaptureEvents,
): Recording {
  let cancelled = false;
  const request = new AbortController();
  let activeFallback: Recording | null = null;
  let mediaRecorder: MediaRecorder | null = null;
  let mediaStream: MediaStream | null = null;
  let stopAmpMonitor = () => {};
  let maxTimer = 0;
  let startedAt = Date.now();
  const chunks: Blob[] = [];

  const cleanupMedia = () => {
    clearTimeout(maxTimer);
    stopAmpMonitor();
    mediaStream?.getTracks().forEach((t) => t.stop());
    mediaStream = null;
  };

  void (async () => {
    const useFasterWhisper = events.handsFree || await isVoiceServerAvailable();
    if (cancelled) return;

    if (!useFasterWhisper || typeof MediaRecorder === "undefined") {
      activeFallback = fallbackDictation.start({
        handsFree: events.handsFree,
        locale: events.locale,
        listening: events.listening,
        partial: events.partial,
        status: events.status,
        done: events.done,
        error: events.error,
      });
      return;
    }

    try {
      mediaStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      if (cancelled) {
        cleanupMedia();
        return;
      }

      const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus"
        : MediaRecorder.isTypeSupported("audio/webm")
          ? "audio/webm"
          : "";

      mediaRecorder = mimeType
        ? new MediaRecorder(mediaStream, { mimeType })
        : new MediaRecorder(mediaStream);

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      mediaRecorder.onstop = async () => {
        cleanupMedia();
        if (cancelled) return;

        const seconds = Math.max(1, (Date.now() - startedAt) / 1000);
        const blob = new Blob(chunks, {
          type: mediaRecorder?.mimeType || "audio/webm",
        });

        if (blob.size < 400) {
          events.error("No speech detected. Please try again.");
          return;
        }

        events.status("Understanding you…");
        try {
          const form = new FormData();
          form.append("audio", blob, "recording.webm");
          form.append("language", events.locale);

          const res = await fetch(`${getVoiceBaseUrl()}/stt`, {
            headers: tutorHeaders(getVoiceBaseUrl()),
            method: "POST",
            signal: AbortSignal.any([request.signal, AbortSignal.timeout(30000)]),
            body: form,
          });
          if (!res.ok) throw new Error(`STT ${res.status}`);
          const data = (await res.json()) as { text?: string };
          if (cancelled) return;

          const text = data.text?.trim() ?? "";
          if (!text) {
            events.error("No speech detected. Please try again.");
            return;
          }
          events.done(text, seconds);
        } catch {
          if (cancelled) return;
          voiceServerHealthy = false;
          events.status("Transcribing on this device…");
          activeFallback = fallbackDictation.transcribe(events, blob);
        }
      };

      startedAt = Date.now();
      mediaRecorder.start(250);
      stopAmpMonitor = attachAmplitudeMonitor(mediaStream, events.amplitude,
        events.handsFree ? () => {
          if (!cancelled && mediaRecorder?.state === "recording") {
            events.status("Understanding you…");
            mediaRecorder.stop();
          }
        } : undefined);
      events.listening();

      maxTimer = window.setTimeout(() => {
        if (!cancelled && mediaRecorder?.state === "recording") {
          events.status("Finishing transcript…");
          mediaRecorder.stop();
        }
      }, events.handsFree ? 45000 : 20000);
    } catch {
      cleanupMedia();
      if (cancelled) return;
      activeFallback = fallbackDictation.start({
        handsFree: events.handsFree,
        locale: events.locale,
        listening: events.listening,
        partial: events.partial,
        status: events.status,
        done: events.done,
        error: events.error,
      });
    }
  })();

  return {
    stop() {
      if (activeFallback) {
        activeFallback.stop();
        return;
      }
      if (mediaRecorder && mediaRecorder.state === "recording") {
        events.status("Processing speech…");
        mediaRecorder.stop();
      }
    },
    cancel() {
      cancelled = true;
      request.abort();
      if (activeFallback) {
        activeFallback.cancel();
        return;
      }
      if (mediaRecorder && mediaRecorder.state === "recording") {
        mediaRecorder.onstop = null;
        mediaRecorder.stop();
      }
      cleanupMedia();
    },
  };
}

interface QueuedSpeech {
  text: string;
  langIndex: number;
  rate: number;
}

export interface TutorSpeaker {
  enqueue: (text: string, langIndex: number, rate?: number) => void;
  stop: () => void;
  isSpeaking: () => boolean;
}

export function createTutorSpeaker(callbacks: {
  onSpeakingChange: (speaking: boolean) => void;
  onAmplitude: (level: number) => void;
}): TutorSpeaker {
  let queue: QueuedSpeech[] = [];
  let speaking = false;
  let aborted = false;
  let fetchController: AbortController | null = null;
  let currentAudio: HTMLAudioElement | null = null;
  let currentObjectUrl: string | null = null;
  let audioCtx: AudioContext | null = null;
  let ampRaf = 0;

  const setSpeaking = (next: boolean) => {
    if (speaking !== next) {
      speaking = next;
      callbacks.onSpeakingChange(next);
    }
  };

  const cleanupCurrentAudio = () => {
    cancelAnimationFrame(ampRaf);
    callbacks.onAmplitude(0);
    if (currentAudio) {
      currentAudio.pause();
      currentAudio.src = "";
      currentAudio = null;
    }
    if (currentObjectUrl) {
      URL.revokeObjectURL(currentObjectUrl);
      currentObjectUrl = null;
    }
    if (audioCtx) {
      audioCtx.close().catch(() => {});
      audioCtx = null;
    }
  };

  const playWithKokoro = async (item: QueuedSpeech): Promise<boolean> => {
    const locale = normalizeTargetLocale(locales[item.langIndex] ?? "en-US");
    // Remote tunnels can take longer to answer a probe than to return a clip.
    if (aborted) return false;

    fetchController = new AbortController();
    try {
      const res = await fetch(`${getVoiceBaseUrl()}/tts`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...tutorHeaders(getVoiceBaseUrl()) },
        body: JSON.stringify({
          text: item.text,
          locale,
          speed: item.rate,
        }),
        signal: AbortSignal.any([fetchController.signal, AbortSignal.timeout(35000)]),
      });

      if (res.status === 422) {
        // Locale unsupported by Kokoro; use browser fallback without marking server down
        return false;
      }
      if (!res.ok) {
        voiceServerHealthy = false;
        return false;
      }

      const wavBlob = await res.blob();
      if (aborted) return true;

      currentObjectUrl = URL.createObjectURL(wavBlob);
      const audio = new Audio(currentObjectUrl);
      currentAudio = audio;

      return await new Promise<boolean>((resolve) => {
        try {
          audioCtx = new AudioContext();
          if (audioCtx.state !== "running") throw Error("Audio context suspended");
          const source = audioCtx.createMediaElementSource(audio);
          const analyser = audioCtx.createAnalyser();
          analyser.fftSize = 256;
          source.connect(analyser);
          analyser.connect(audioCtx.destination);

          const data = new Uint8Array(analyser.frequencyBinCount);
          const tick = () => {
            if (!currentAudio || currentAudio.paused) return;
            analyser.getByteTimeDomainData(data);
            let sum = 0;
            for (let i = 0; i < data.length; i++) {
              const v = (data[i] - 128) / 128;
              sum += v * v;
            }
            const rms = Math.sqrt(sum / data.length);
            callbacks.onAmplitude(Math.min(1, Math.max(0.15, rms * 5.2)));
            ampRaf = requestAnimationFrame(tick);
          };

          audio.onplay = () => {
            ampRaf = requestAnimationFrame(tick);
          };
        } catch {
          // AudioContext optional; audio still plays
        }

        audio.onended = () => {
          cleanupCurrentAudio();
          resolve(true);
        };
        audio.onerror = () => {
          cleanupCurrentAudio();
          resolve(false);
        };
        void audio.play().catch(() => {
          cleanupCurrentAudio();
          resolve(false);
        });
      });

    } catch {
      return false;
    } finally {
      fetchController = null;
    }
  };

  const playWithBrowserFallback = (item: QueuedSpeech) =>
    new Promise<void>((resolve) => {
      if (aborted) {
        resolve();
        return;
      }
      playPronunciation(
        item.text,
        item.langIndex,
        item.rate,
        () => resolve(),
        "tutor",
      );
    });

  const drain = async () => {
    if (speaking) return;
    aborted = false;
    setSpeaking(true);

    while (queue.length > 0 && !aborted) {
      const next = queue.shift()!;
      const usedKokoro = await playWithKokoro(next);
      if (!usedKokoro && !aborted) {
        await playWithBrowserFallback(next);
      }
    }

    setSpeaking(false);
  };

  return {
    enqueue(text: string, langIndex: number, rate = 0.96) {
      const clean = stripEmojisForSpeech(text);
      if (!clean) return;
      aborted = false;
      queue.push({ text: clean, langIndex, rate });
      void drain();
    },
    stop() {
      aborted = true;
      queue = [];
      fetchController?.abort();
      fetchController = null;
      cleanupCurrentAudio();
      stopPronunciation();
      setSpeaking(false);
    },
    isSpeaking() {
      return speaking;
    },
  };
}
