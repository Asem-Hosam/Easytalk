/// <reference types="dom-speech-recognition" />
type Events = {
  handsFree?: boolean;
  locale: string;
  listening: () => void;
  partial: (text: string) => void;
  status: (message: string) => void;
  done: (text: string, seconds: number) => void;
  error: (message: string) => void;
};
export type Recording = { stop: () => void; cancel: () => void };
let preferLocal = false;

export function createDictation() {
  let worker: Worker | undefined;
  function release() {
    worker?.terminate();
    worker = undefined;
  }
  function start(events: Events): Recording {
    const Native = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Native || preferLocal || "brave" in navigator) return local(events);
    const speech = new Native();
    speech.lang = events.locale;
    speech.interimResults = true;
    speech.continuous = !events.handsFree;
    let latest = "",
      closed = false;
    let started = Date.now();
    let stopped = 0;
    let timer: number;
    function close() {
      closed = true;
      clearTimeout(timer);
    }
    function finish() {
      if (closed) return;
      close();
      if (latest.trim())
        events.done(latest.trim(), ((stopped || Date.now()) - started) / 1000);
      else {
        preferLocal = true;
        events.error(
          "No speech detected. Check the microphone, then tap again for on-device transcription.",
        );
      }
    }
    speech.onstart = () => {
      if (closed) return;
      clearTimeout(timer);
      started = Date.now();
      events.listening();
    };
    speech.onresult = (e) => {
      if (closed) return;
      const parts: string[] = [];
      for (let i = 0; i < e.results.length; i++)
        parts.push(e.results[i][0].transcript.trim());
      latest = parts.join(" ").trim();
      events.partial(latest);
    };
    speech.onend = finish;
    speech.onerror = (e) => {
      if (closed) return;
      if (latest) {
        finish();
        return;
      }
      close();
      if (e.error === "not-allowed" || e.error === "audio-capture") {
        events.error(
          "Allow microphone access in site settings and check your input device.",
        );
      } else {
        preferLocal = true;
        events.error(
          "No transcript received. Tap the mic again to use on-device transcription.",
        );
      }
    };
    timer = window.setTimeout(() => {
      if (!closed) {
        finish();
        speech.abort();
      }
    }, 20000);
    try {
      speech.start();
    } catch {
      preferLocal = true;
      close();
      return local(events);
    }
    return {
      stop() {
        if (closed) return;
        clearTimeout(timer);
        stopped = Date.now();
        events.status("Finishing transcript…");
        timer = window.setTimeout(() => {
          finish();
          speech.abort();
        }, 3000);
        try {
          speech.stop();
        } catch {
          finish();
        }
      },
      cancel() {
        close();
        speech.abort();
      },
    };
  }

  function local(events: Events, captured?: Blob): Recording {
    let closed = false,
      recorder: MediaRecorder | undefined,
      stream: MediaStream | undefined;
    const chunks: Blob[] = [];
    let timer: number;
    function stopTracks() {
      stream?.getTracks().forEach((t) => t.stop());
      clearTimeout(timer);
    }
    function fail(message: string) {
      if (closed) return;
      closed = true;
      stopTracks();
      events.error(message);
    }
    function stop() {
      if (closed || recorder?.state !== "recording") return;
      events.status("Preparing audio…");
      recorder.stop();
      stopTracks();
    }
    async function decode() {
      if (closed) return;
      try {
        const audio = new OfflineAudioContext(1, 1, 16000);
        const buffer = await audio.decodeAudioData(
          await new Blob(chunks).arrayBuffer(),
        );
        if (closed) return;
        const samples = buffer.getChannelData(0);
        if (
          samples.length < 4000 ||
          !samples.some((v) => Math.abs(v) > 0.004)
        ) {
          fail("No speech detected. Check your input device and try again.");
          return;
        }
        worker ??= new Worker(
          new URL("./transcribe.worker.ts", import.meta.url),
          { type: "module" },
        );
        const reset = (reason: string) => {
          release();
          fail(reason);
        };
        timer = window.setTimeout(
          () => reset("Transcription timed out. Please try again."),
          180000,
        );
        worker.onerror = () =>
          reset("Couldn’t start on-device transcription. Please try again.");
        worker.onmessage = ({ data }) => {
          if (closed) return;
          if (data.status) {
            events.status(data.status);
            return;
          }
          if (data.error) {
            reset(data.error);
            return;
          }
          if (!data.text) {
            fail("No speech detected. Try speaking closer to the microphone.");
            return;
          }
          closed = true;
          clearTimeout(timer);
          events.done(data.text, buffer.duration);
        };
        worker.postMessage({ samples, language: events.locale.split("-")[0] }, [
          samples.buffer,
        ]);
      } catch {
        fail("Couldn’t read the recording. Please try a longer phrase.");
      }
    }
    async function record() {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            channelCount: 1,
            echoCancellation: true,
            noiseSuppression: true,
          },
        });
        if (closed) {
          stopTracks();
          return;
        }
        recorder = new MediaRecorder(stream);
        recorder.ondataavailable = (e) => {
          if (e.data.size) chunks.push(e.data);
        };
        recorder.onerror = () =>
          fail("Recording failed. Check your microphone.");
        recorder.onstop = () => {
          stopTracks();
          void decode();
        };
        recorder.start();
        events.listening();
        timer = window.setTimeout(stop, 60000);
      } catch {
        fail(
          "Microphone unavailable. Allow access in site settings and use HTTPS or localhost.",
        );
      }
    }
    if (captured) {
      chunks.push(captured);
      void decode();
    } else void record();
    return {
      stop,
      cancel() {
        closed = true;
        if (recorder?.state === "recording") recorder.stop();
        stopTracks();
        release();
      },
    };
  }
  return { start, release, transcribe: local };
}
