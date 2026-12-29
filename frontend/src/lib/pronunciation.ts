import { useSyncExternalStore } from "react";
import { locales } from "@/data";
import { getVoiceBaseUrl, tutorHeaders } from "@/config/laravelRoutes";

export interface PronunciationInfo {
  word: string;
  phonetic?: string;
  audioUrl?: string;
  recordings: string[];
}

const cache = new Map<string, Promise<PronunciationInfo | null>>();
export function lookupEnglishPronunciation(word: string) {
  const clean = word.trim().toLowerCase();
  if (!/^[a-z]+(?:[-'][a-z]+)*$/.test(clean)) return Promise.resolve(null);
  const cached = cache.get(clean);
  if (cached) return cached;
  const request = fetch(
    "https://api.dictionaryapi.dev/api/v2/entries/en/" +
      encodeURIComponent(clean),
    { signal: AbortSignal.timeout?.(3000) },
  )
    .then(async (res) => {
      if (!res.ok) throw Error();
      const [entry] = await res.json();
      const sounds: { text?: string; audio?: string }[] = entry.phonetics ?? [];
      const recordings = sounds.flatMap((p) =>
        p.audio?.startsWith("https://") ? [p.audio] : [],
      );
      return {
        word: clean,
        phonetic: entry.phonetic || sounds.find((p) => p.text)?.text,
        audioUrl: recordings[0],
        recordings,
      };
    })
    .catch(() => {
      cache.delete(clean);
      return null;
    });
  if (cache.size >= 100) cache.delete(cache.keys().next().value!);
  cache.set(clean, request);
  return request;
}

type Phase = "loading" | "playing" | "idle" | "error";
let status: { phase: Phase; source: string } = { phase: "idle", source: "" };
const listeners = new Set<() => void>();
function publish(phase: Phase, source = "") {
  status = { phase, source };
  listeners.forEach((fn) => fn());
}
function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}
export const useAudioStatus = () =>
  useSyncExternalStore(subscribe, () => status);

type Request = {
  text: string;
  locale: string;
  rate: number;
  signal: AbortSignal;
  started: () => void;
};
type Provider = (request: Request) => Promise<void>;

const LOCALE_NORMALIZATION: Record<string, string> = {
  tr: "tr-TR",
  es: "es-ES",
  fr: "fr-FR",
  de: "de-DE",
  ar: "ar-SA",
};

export function stripEmojisForSpeech(text: string): string {
  return text
    .replace(/[\p{Emoji_Presentation}\p{Extended_Pictographic}\uFE0F\u200D]/gu, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}

export function normalizeTargetLocale(locale: string): string {
  const clean = locale.replace(/_/g, "-").trim();
  const base = clean.split("-")[0].toLowerCase();
  if (base === "en") {
    return clean.toLowerCase() === "en-gb" ? "en-GB" : clean || "en-US";
  }
  return LOCALE_NORMALIZATION[base] ?? clean;
}

async function loadBrowserVoices(
  synth: SpeechSynthesis,
  signal: AbortSignal,
): Promise<SpeechSynthesisVoice[]> {
  const existing = synth.getVoices();
  if (existing.length > 0) return existing;

  if (!synth.addEventListener) return synth.getVoices();

  await new Promise<void>((resolve) => {
    function ready() {
      clearTimeout(timeout);
      synth.removeEventListener("voiceschanged", ready);
      signal.removeEventListener("abort", ready);
      resolve();
    }
    const timeout = window.setTimeout(ready, 1500);
    synth.addEventListener("voiceschanged", ready);
    signal.addEventListener("abort", ready);
  });

  return synth.getVoices();
}

export function pickNativeVoice(
  voices: SpeechSynthesisVoice[],
  rawLocale: string,
): SpeechSynthesisVoice | undefined {
  const target = normalizeTargetLocale(rawLocale).toLowerCase();
  const targetBase = target.split("-")[0];

  const normalized = voices.map((v) => ({
    voice: v,
    lang: v.lang.replace(/_/g, "-").toLowerCase(),
  }));

  // 1. Exact locale match (e.g. tr-tr, en-gb, en-us, es-es, fr-fr, de-de, ar-sa)
  const exact = normalized.find((v) => v.lang === target);
  if (exact) return exact.voice;

  // 2. Same base language only (e.g. tr -> tr-*, never fall back to en-*)
  const sameLang = normalized.find(
    (v) => v.lang.split("-")[0] === targetBase,
  );
  return sameLang?.voice;
}

const deviceVoice: Provider = async ({
  text,
  locale,
  rate,
  signal,
  started,
}) => {
  const synth = window.speechSynthesis;
  if (!synth) throw Error("Speech synthesis unavailable");

  const targetLocale = normalizeTargetLocale(locale);
  const voices = await loadBrowserVoices(synth, signal);
  if (signal.aborted) return;

  const voice = pickNativeVoice(voices, targetLocale);
  // Never read foreign-language text (e.g. Turkish) using an English or mismatched voice.
  if (!voice) {
    throw Error(`No native browser voice available for ${targetLocale}`);
  }

  return new Promise<void>((resolve, reject) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = voice;
    utterance.lang = voice.lang || targetLocale;
    utterance.rate = rate;
    utterance.onstart = started;
    utterance.onend = () => resolve();
    utterance.onerror = () => reject();
    signal.addEventListener(
      "abort",
      () => {
        synth.cancel();
        reject();
      },
      { once: true },
    );
    synth.speak(utterance);
  });
};

const localServerVoice: Provider = async ({
  text,
  locale,
  rate,
  signal,
  started,
}) => {
  const targetLocale = normalizeTargetLocale(locale);
  const res = await fetch(`${getVoiceBaseUrl()}/tts`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...tutorHeaders(getVoiceBaseUrl()) },
    body: JSON.stringify({
      text,
      locale: targetLocale,
      speed: rate,
    }),
    signal,
  });
  if (!res.ok) throw Error(`Local TTS unavailable (${res.status})`);
  const blob = await res.blob();
  if (signal.aborted) throw Error("Aborted");
  const url = URL.createObjectURL(blob);
  try {
    await playClip(url, { rate: 0.92, signal, started });
  } finally {
    URL.revokeObjectURL(url);
  }
};

const dictionaryVoice: Provider = async ({
  text,
  locale,
  rate,
  signal,
  started,
}) => {
  const info = await lookupEnglishPronunciation(text);
  const accent = locale === "en-GB" ? "uk" : locale.slice(3).toLowerCase();
  const url =
    info?.recordings.find((s) =>
      s.toLowerCase().includes("-" + accent + "."),
    ) ?? info?.audioUrl;
  if (!url || signal.aborted) throw Error();
  return playClip(url, { rate, signal, started });
};
const packs: Record<
  string,
  () => Promise<{ clips: Readonly<Record<string, string>> }>
> = {
  tr: () => import("./trClips"),
  fr: () => import("./frClips"),
  es: () => import("./esClips"),
  de: () => import("./deClips"),
};
const lessonVoice: Provider = async (request) => {
  const code = request.locale.split("-")[0];
  const { clips } = await packs[code]();
  const key = request.text
    .normalize("NFC")
    .toLocaleLowerCase(request.locale)
    .replace(/[.,!?]+$/u, "")
    .trim();
  const file = Object.hasOwn(clips, key) ? clips[key] : undefined;
  if (!file || request.signal.aborted) throw Error("No local clip");
  return playClip("/speech/" + code + "/" + file + ".mp3", request);
};
function playClip(
  url: string,
  { rate, signal, started }: Pick<Request, "rate" | "signal" | "started">,
) {
  return new Promise<void>((resolve, reject) => {
    const clip = new Audio(url);
    clip.playbackRate = rate / 0.92;
    clip.preservesPitch = true;
    clip.onplaying = started;
    clip.onended = () => resolve();
    clip.onerror = () => reject();
    signal.addEventListener(
      "abort",
      () => {
        clip.pause();
        clip.removeAttribute("src");
        reject();
      },
      { once: true },
    );
    clip.play().catch(reject);
  });
}

let active: AbortController | undefined;
let resetTimer: number | undefined;
export function stopPronunciation() {
  clearTimeout(resetTimer);
  active?.abort();
  active = undefined;
  if (status.phase !== "idle") publish("idle");
}

export async function playPronunciation(
  text: string,
  langIndex: number,
  rate = 0.92,
  onEnd?: (success: boolean) => void,
  source = "practice",
) {
  stopPronunciation();
  text = stripEmojisForSpeech(text.trim());
  if (!text) {
    onEnd?.(false);
    return;
  }
  const session = new AbortController();
  active = session;
  const locale = locales[langIndex] ?? "en-US";
  publish("loading", source);
  let timer: number;
  function finish(phase: "idle" | "error") {
    if (active !== session) return;
    clearTimeout(timer);
    active = undefined;
    session.abort();
    publish(phase);
    if (phase === "error")
      resetTimer = window.setTimeout(stopPronunciation, 3500);
    onEnd?.(phase === "idle");
  }
  function started() {
    if (session.signal.aborted) return;
    clearTimeout(timer);
    timer = window.setTimeout(
      () => finish("error"),
      Math.max(20000, text.length * 350),
    );
    publish("playing", source);
  }
  const remote = /^https?:/i.test(getVoiceBaseUrl());
  timer = window.setTimeout(() => finish("error"), remote ? 35000 : 9000);
  session.signal.addEventListener("abort", () => clearTimeout(timer), {
    once: true,
  });
  const providers = [deviceVoice, localServerVoice];
  if (Object.hasOwn(packs, locale.split("-")[0]))
    providers.unshift(lessonVoice);
  // Only send curated English words to the public dictionary, never tutor messages.
  if (
    locale.startsWith("en") &&
    source === "practice" &&
    /^[a-z]{2,}$/i.test(text)
  ) {
    const exact = window.speechSynthesis
      ?.getVoices()
      .some((v) => v.lang.toLowerCase() === locale.toLowerCase());
    if (!exact && (langIndex === 0 || langIndex === 1))
      providers.unshift(dictionaryVoice);
    else providers.push(dictionaryVoice);
  }
  for (const provide of providers) {
    if (session.signal.aborted) return;
    try {
      await provide({ text, locale, rate, signal: session.signal, started });
      finish("idle");
      return;
    } catch {
      /* try next provider */
    }
  }
  finish("error");
}
