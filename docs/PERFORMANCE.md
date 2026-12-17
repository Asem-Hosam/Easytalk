# EasyTalk production measurements

Measured locally on Windows using the existing Vite 7.3.8 production build and headless Edge, with a fresh context for each landing sample. Sizes use decimal units.

| Metric | Original | Updated | Change |
| --- | ---: | ---: | ---: |
| Landing resource bodies | 2,294,420 B | 418,520 B | −81.8% |
| Entry JS | 678.11 kB | 542.60 kB | −20.0% |
| Entry JS, gzip | 235.95 kB | 181.20 kB | −23.2% |
| CSS, gzip | 28.55 kB | 31.14 kB | +2.59 kB |
| Light hero image | 1,643,962 B | 168,030 B | −89.8% |
| All files in dist | 3,603,600 B | 26.44 MB | +634% |

The landing measurement sums Resource Timing encodedBodySize after the light hero appears and a 1.1-second wait. It excludes the HTML document and headers. Local preview compression, device capabilities and viewport affect results. This measures bytes, not real-user latency. The dark hero uses the original WebP. The local dictation runtime adds a 21.6 MB WASM file and a separate worker to the deployment. They load only for on-device transcription. Remote model weights are additional and excluded here. Original public images remain available at their old URLs.

The café activities and shared select load as the practice section approaches the viewport. Their deferred bytes are excluded from the initial landing measurement. The initial JavaScript no longer includes session code for lessons, quizzes or chat. Search and shader code loads with the quiz hub. The existing stylesheets remain in cascade order because the quiz and lesson screens share controls. The Latin variable font is preloaded and the other subsets retain unicode-range loading.

## Reproduce

Run these commands from the project root with the existing dependencies installed.

```sh
npm run build
node tests/audio.mjs
node tests/smoke.mjs
```

The smoke suite uses the local Vite preview on port 4192 and Edge on Windows. Set BROWSER_CHANNEL for a different installed Playwright channel. Use a frontend-only build with VITE_LARAVEL_URL unset. Tests use a fresh browser context, simulated synthesis and recognition, and blocked dictionary requests. They check desktop light and mobile dark layouts, language changes, feedback, completion, results and tutor controls. The audio suite uses provider doubles. Neither verifies acoustic quality or real microphone permissions.

The [Cult UI Rolling Number](https://www.cult-ui.com/docs/components/rolling-number) source was installed from its registry and adapted for reduced motion and initial counts. [21st.dev](https://21st.dev/) was also evaluated. Existing quiz, search and tutor components were kept to avoid redundant controls and dependencies.

