# EasyTalk AI — Interactive AI Language Learning Platform

Graduation Project featuring a **React 19 + TypeScript + Vite** frontend (`frontend/`) and a **Laravel 12 + SQLite/MySQL + Python Speech** backend (`backend/`), powered locally by **Ollama (`qwen3:4b-instruct`)**, **Faster Whisper STT**, and **Kokoro ONNX / Edge / Piper TTS**.

---

## Project Structure

```text
Easytalk/
├── frontend/                  # React 19, TypeScript, Tailwind CSS, Framer Motion client
│   ├── public/                # Static assets, stickers, speech clips
│   ├── src/                   # Pages, AI Tutor, Quizzes, Letter Catch game, API client
│   └── vite.config.ts         # Dev server proxies (/api, /ollama, /voice-api)
├── backend/                   # Laravel 12 REST API + Database + Python Voice Service
│   ├── app/                   # Models, Middleware, and API Controllers
│   ├── database/
│   │   ├── database.sqlite    # Pre-migrated & seeded portable SQLite DB (USB-ready!)
│   │   ├── schema_mysql.sql   # MySQL 8.0+ schema reference for XAMPP / MySQL
│   │   ├── migrations/        # Full Laravel relational schema
│   │   └── seeders/           # Pre-seeded learners, lessons, quizzes, leaderboard, chats
│   ├── routes/api.php         # Auth, Profile, Progress, Games, Leaderboard, Tutor Chats, AI Gateway
│   └── voice_server/          # FastAPI Faster-Whisper STT + Kokoro/Edge/Piper TTS + Async Gateway
├── docs/
│   ├── PROJECT_DOCUMENTATION.md  # Full graduation guide (Local AI + DB + Vercel Cloudflare Tunnel)
│   └── AI_VOICE_ARCHITECTURE.md  # Detailed LLM, STT, and TTS technical reference
├── start-local.ps1            # One-click local launcher (USB Flash Drive / Local Dev)
└── start-cloudflare-tunnel.ps1 # One-click HTTPS Cloudflare Tunnel for Vercel Live Demo
```

---

## Quick Start (USB Flash Drive / Local Machine)

Run everything with a single PowerShell script from the root folder:

```powershell
.\start-local.ps1
```

Then open **http://localhost:5173**

### Pre-Seeded Demo Accounts
| Name | Email | Password | Track |
| --- | --- | --- | --- |
| **Asem Hosam** | `asem@easytalk.ai` | `password123` | Turkish (from Arabic) |
| **Aya Chekhab** | `aya@easytalk.ai` | `password123` | French (from Arabic) |
| **Ahmed Jamal** | `ahmed@easytalk.ai` | `password123` | German (from Arabic) |

*(You can also register a brand-new account from `/register`!)*

---

## Connecting Live Vercel Deployment to Local AI (Demo Recording)

To let your live **Vercel** site (`https://...vercel.app`) communicate with your local **Ollama (`qwen3:4b-instruct`)**, **Voice Server**, and **Laravel Database** during your demo:

1. Run the tunnel launcher on your laptop:
   ```powershell
   .\start-cloudflare-tunnel.ps1
   ```
2. Copy the printed `https://xxxx-xxxx.trycloudflare.com` URL.
3. Open your Vercel site with `?tunnel=`:
   ```text
   https://YOUR-VERCEL-APP.vercel.app/?tunnel=https://xxxx-xxxx.trycloudflare.com
   ```
   *(Or paste the tunnel URL inside **Profile → Live Tunnel (Vercel Demo)** and click **Apply**!)*

See [`docs/PROJECT_DOCUMENTATION.md`](docs/PROJECT_DOCUMENTATION.md) for full architecture and defense documentation.
