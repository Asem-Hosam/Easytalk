# EasyTalk pronunciation

Reviewed 17 December 2026. Prices below are published USD list rates. Confirm the billing region, voice tier and current allowances before launch. No paid API was called.

## Current frontend

The player in [pronunciation.ts](../src/lib/pronunciation.ts) serves the landing page, lessons, quizzes, results and tutor. It uses the existing locale order in [data.ts](../src/data.ts). English supports GB, US, AU, CA, IE and NZ. The other targets are es-ES, fr-FR, de-DE and tr-TR. Arabic remains a translation language.

- For Turkish, German, French and Spanish the player first checks a lazy-loaded index of [locally synthesized examples](../public/speech/CREDITS.md). The 520 clips total 5.54 MB on disk. Only requested MP3s load, with pitch preserved at slower speed. There is no synthesis account, API key or per-character charge. Hosting bandwidth still applies. No microphone data or chat text is sent to Piper. Verify Turkish commercial rights before launch. Review generated pronunciations with native speakers, especially short sounds.
- [Web Speech synthesis](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesis) handles uncovered text and unavailable recordings. It prefers the exact locale, then another voice in the same language. For non-English requests an empty voice list gets a short wait for voiceschanged. Without a matching language the player reports an error. For English only, an empty inventory still permits a browser locale request. Device voices may run remotely and accent quality varies.
- [Free Dictionary API](https://dictionaryapi.dev/) supplies English phonetics and optional recordings at no charge. Example GET [coffee](https://api.dictionaryapi.dev/api/v2/entries/en/coffee). For curated English practice words, prefer a recording when no exact British or US voice is available. Otherwise try synthesis first. Accent suffixes on recording filenames are hints only. A response may lack IPA or audio. Check individual media rights before redistributing any files. No availability guarantee is assumed.
- The in-memory map coalesces lookups and keeps up to 100 entries. Failed lookups can retry. Browser HTTP caching governs media bytes. Switching items cancels playback and invalidates late results. Shared lookups may finish in the background. A startup timeout prevents stuck indicators. Blocked automatic playback may require a manual tap.
- The café example uses spoken letter names and demonstrates /k/ in context. Browser synthesis cannot reliably vocalize raw IPA. For isolated sounds use reviewed recordings or approved phoneme markup. Do not send tutor text or microphone input to the dictionary.

```ts
import { playPronunciation, stopPronunciation } from "@/lib/pronunciation";

await playPronunciation("Un café, por favor.", 6, 0.92);
await playPronunciation("Un café, por favor.", 6, 0.64);
// In route or exercise cleanup
stopPronunciation();
```

## Tutor dictation

Chat leaves the transcript in the composer for review. Voice mode sends it to the tutor after transcription. The configured Laravel chat endpoint receives message text when enabled.

- Native Web Speech recognition may use a browser service. The controller waits for the [recognition end event](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition/end_event) after stop and retains the last available transcript. After a service failure or empty result, the next attempt uses the local path.
- Brave and browsers without native recognition record up to 60 seconds per turn with MediaRecorder. After stop, a worker runs [multilingual Whisper Tiny](https://huggingface.co/onnx-community/whisper-tiny) through Transformers.js. Model files are fetched from Hugging Face and cached when permitted. Audio stays in the browser on this path. Allow microphone access on HTTPS or localhost. First-use download and CPU inference can take time.
- A synthetic English WAV passed through a browser audio stream into MediaRecorder, the production worker and the chat composer. This checks actual model inference but does not validate microphone hardware or every language.

## Cloud options for Laravel

| Service | Published price per million characters | Integration and limits |
| --- | --- | --- |
| [Google Cloud Text-to-Speech](https://cloud.google.com/text-to-speech/pricing) | Standard and WaveNet $4 after 4 million free characters per month for the respective tier. Chirp 3 HD $30 after 1 million. | [Synthesize](https://cloud.google.com/text-to-speech/docs/reference/rest/v1/text/synthesize) returns base64 audioContent. Enforce the [5,000-byte input limit](https://cloud.google.com/text-to-speech/quotas) including markup. Check [SSML](https://cloud.google.com/text-to-speech/docs/ssml) and rate support per model. |
| [Amazon Polly](https://aws.amazon.com/polly/pricing/) | Standard $4 and Neural $16 outside free allowances. | [SynthesizeSpeech](https://docs.aws.amazon.com/polly/latest/dg/API_SynthesizeSpeech.html) returns an audio stream. Voice, engine and region must agree. Verify [phoneme support](https://docs.aws.amazon.com/polly/latest/dg/phoneme-tag.html) per language and test the chosen voice before enabling IPA. |

At 10,000 uncached utterances averaging 60 billable characters, the list cost before allowances is $2.40 at $4 per million or $9.60 at $16. Storage, transfer, recognition and tutor inference are separate. Compare samples with native speakers for all ten locales before selecting a provider. Start with standard voices for common phrases and recorded clips for individual sounds.

### Server examples

With a Google service identity, POST the following JSON to `https://texttospeech.googleapis.com/v1/text:synthesize` with an OAuth access token. Decode audioContent once on the server.

```json
{
  "input": { "text": "Un café, por favor." },
  "voice": { "languageCode": "es-ES" },
  "audioConfig": { "audioEncoding": "MP3", "speakingRate": 0.8 }
}
```

With a role-backed AWS SDK for PHP client, a server-owned SSML template can control the pronunciation of a specific word.

```php
$result = $polly->synthesizeSpeech([
    'Engine' => 'standard', 'VoiceId' => 'Joanna',
    'TextType' => 'ssml', 'OutputFormat' => 'mp3',
    'Text' => '<speak><phoneme alphabet="ipa" ph="kæt">cat</phoneme></speak>',
]);
return response((string) $result['AudioStream'], 200, ['Content-Type' => 'audio/mpeg']);
```

## Backend handoff

1. Add a Laravel POST endpoint such as `/api/pronunciation` accepting text or a curated content ID, BCP 47 locale and rate. Validate length, locale, rate, session and quota. Reject client SSML. Use a separate restricted list for public landing samples.
2. Keep credentials in the server secret store with least privilege. Never put secrets in VITE variables. Use the existing Sanctum session and CSRF setup. Configure the Vercel origin explicitly for credentialed requests.
3. Return audio/mpeg or a short-lived signed URL plus the resolved locale. The current Laravel helper expects JSON, so use a signed URL with that helper or implement a binary response path. Add a provider with the existing Request contract, connect cancellation to fetch and media cleanup, and keep device speech as fallback.
4. Cache approved content by normalized text, voice, locale, engine version, rate and format. Separate private tutor content from shared assets. Define retention and consent before saving learner text or recordings. Log timing, fallback counts and cost without transcript content.
5. Test cold starts, missing language packs, blocked autoplay, rapid changes, offline devices, quota errors and screen readers. Validate real audio in mobile Safari, Android Chrome and desktop browsers. Speech recognition and pronunciation scoring require separate evaluation and explicit microphone permission.

