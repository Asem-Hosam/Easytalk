import assert from "node:assert/strict";
import { createServer } from "vite";

const server = await createServer({
  server: { middlewareMode: true, hmr: false },
  optimizeDeps: { noDiscovery: true },
});
try {
  const { lookupEnglishPronunciation, playPronunciation, stopPronunciation } =
    await server.ssrLoadModule("/src/lib/pronunciation.ts");
  const spoken = [];
  let requests = 0;
  let release;
  globalThis.window = globalThis;
  const demo = "https://demo.free.pinggy.net/" + "a".repeat(48);
  globalThis.localStorage = { getItem: key => key === "easytalk_tunnel_url" ? demo : null };
  const routes = await server.ssrLoadModule("/src/config/laravelRoutes.ts");
  assert.equal(routes.getVoiceBaseUrl(), demo + "/api/voice");
  assert.equal(routes.getOllamaBaseUrl(), demo + "/api/ollama");
  assert.ok(!routes.getApiBase().startsWith(demo));
  assert.deepEqual(routes.tutorHeaders("/voice-api"), {});
  globalThis.SpeechSynthesisUtterance = class {
    constructor(text) {
      this.text = text;
    }
  };
  globalThis.speechSynthesis = {
    getVoices: () => [{ lang: "en-US" }, { lang: "en-AU" }],
    speak(u) {
      spoken.push(u);
      u.onstart();
      u.onend();
    },
    cancel() {},
  };
  globalThis.fetch = async (url, options) => {
    if (url === demo + "/api/voice/tts") {
      assert.equal(options.headers["X-Pinggy-No-Screen"], "true");
      return { ok: false, status: 502 };
    }
    requests++;
    return new Promise((resolve) => {
      release = () =>
        resolve({
          ok: true,
          json: async () => [
            {
              phonetic: "test",
              phonetics: [{ audio: "https://example.org/test-uk.mp3" }],
            },
          ],
        });
    });
  };
  const clips = [];
  globalThis.Audio = class {
    constructor(url) {
      clips.push(url);
    }
    async play() {
      throw Error("playback blocked");
    }
    pause() {}
    removeAttribute() {}
  };
  assert.equal(await lookupEnglishPronunciation("two words"), null);
  const pending = playPronunciation("test", 0);
  const shared = lookupEnglishPronunciation("TEST");
  assert.equal(requests, 1);
  await playPronunciation("Next sentence", 2, 0.6);
  release();
  await pending;
  assert.equal((await shared).phonetic, "test");
  assert.equal(spoken[0].voice.lang, "en-AU");
  assert.equal(spoken[0].rate, 0.6);
  assert.equal(clips.length, 0);
  await playPronunciation("test", 0);
  assert.equal(clips.length, 1);
  assert.equal(requests, 1);
  assert.equal(spoken[1].lang, "en-US");
  await playPronunciation("private", 0, 0.9, undefined, "tutor");
  assert.equal(requests, 1);
  let success;
  await playPronunciation("KAHVE!", 9, 0.92, (ok) => (success = ok));
  assert.match(clips.at(-1), /^\/speech\/tr\//);
  assert.equal(success, false);
  assert.equal(spoken.length, 3);
  speechSynthesis.getVoices = () => [{ lang: "tr-TR" }];
  await playPronunciation("Kahve", 9);
  assert.equal(spoken.at(-1).voice.lang, "tr-TR");
  let ended = false;
  speechSynthesis.speak = (u) => {
    spoken.push(u);
    u.onstart();
  };
  speechSynthesis.getVoices = () => [{ lang: "en-AU" }];
  const playing = playPronunciation("Testing cancellation", 2, 0.92, () => {
    ended = true;
  });
  await Promise.resolve();
  assert.equal(spoken.at(-1).text, "Testing cancellation");
  stopPronunciation();
  spoken.at(-1).onend();
  await playing;
  assert.equal(ended, false);
  console.log(
    "Audio cache, cancellation, regional voice, fallback and privacy checks passed",
  );
} finally {
  await server.close();
}
