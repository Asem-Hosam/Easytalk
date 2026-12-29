# توثيق مشروع التخرج الشامل — EasyTalk AI

هذا المستند يشرح بالتفصيل هيكلة المشروع بعد التنظيم، قاعدة البيانات، آلية عمل نموذج الذكاء الاصطناعي المحلي (**Ollama `qwen3:4b-instruct`**) ومكتبات الصوتيات، وكيفية ربط النسخة المرفوعة على **Vercel** بالموديل المحلي على جهازك عبر **Cloudflare Tunnel** لتصوير الديمو أو المناقشة.

---

## 1. هيكلة المشروع (Two-Folder Clean Architecture)

تم تقسيم المشروع وتنظيفه بالكامل إلى مجلدين رئيسيين جاهزين للتسليم على فلاشة (USB Flash Drive):

1. **`frontend/` (الواجهة الأمامية — React 19 + TypeScript + Vite + Tailwind CSS)**:
   - تسجيل حساب جديد (`/register`)، تسجيل الدخول (`/login`)، واختيار اللغة الأم ولغة التعلم (`/onboarding/language`).
   - لوحة الطالب (`Dashboard`)، مسار الدروس التفاعلي (`Lessons`)، الاختبارات (`Quizzes`)، لعبة `Letter Catch`، لوحة المتصدرين (`Leaderboards`)، والملف الشخصي مع اختيار وحفظ الأفاتار (`Profile`).
   - المدرس الذكي (`AI Tutor`) بوضعي المحادثة النصية (`Chat`) والمحادثة الصوتية (`Voice`) مع حفظ سجل المحادثات في قاعدة البيانات.

2. **`backend/` (الخادم الخلفي — Laravel 12 + SQLite / MySQL + Python Voice Server)**:
   - نظام حسابات كامل بـ Bearer Token (`POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `POST /api/auth/logout`, `PUT /api/profile`).
   - حفظ تقدم الدروس (`POST /api/progress/lesson`)، نتائج لعبة Letter Catch (`POST /api/progress/game`)، نتائج الكويزات (`POST /api/progress/quiz`)، ووقت الممارسة اليومي والـ Streak (`POST /api/progress/activity`).
   - نظام الترتيب والنقاط الحقيقي (`GET /api/leaderboard`) الذي يحسب نقاط الـ XP وترتيب الطالب الفعلي (`Rank #1, #2...`) بين المتعلمين.
   - حفظ واسترجاع وحذف محادثات الـ AI Tutor (`GET/POST/DELETE /api/tutor/chats`).
   - **`backend/voice_server/`**: سيرفر الصوتيات المحلي بـ FastAPI لتشغيل **Faster Whisper** (تحويل الصوت لنص) و**Kokoro ONNX / Edge TTS / Piper TTS** (تحويل النص لصوت طبيعي) وبوابة الربط الموحدة لـ Cloudflare Tunnel.

---

## 2. قاعدة البيانات (لماذا SQLite + MySQL معاً هي الأفضل للتسليم على فلاشة؟)

- **الوضع الافتراضي الجاهز على الفلاشة (`SQLite`)**:
  - الملف موجود ومجهز مسبقاً في `backend/database/database.sqlite` وتم عمل `migrate` و`seed` له بالفعل.
  - الميزة الكبرى عند تسليم المشروع على **فلاشة للدكتورة**: يعمل فوراً بضغطة واحدة دون الحاجة لتثبيت أو ضبط MySQL أو XAMPP أو إنشاء قاعدة بيانات يدوياً، كما تم تضمين نسخة PHP 8.3 محمولة داخل `backend/.php83` لتجنب تعارض إصدارات PHP القديمة.
- **دعم MySQL الكامل (`backend/database/schema_mysql.sql`)**:
  - في حال أرادت الدكتورة فحص جداول SQL في phpMyAdmin / MySQL Workbench، يوجد ملف `backend/database/schema_mysql.sql` جاهز، ويمكن التحويل لـ MySQL بتغيير `DB_CONNECTION=mysql` في `backend/.env` وتشغيل `php artisan migrate:fresh --seed`.

### أهم الجداول في قاعدة البيانات
| الجدول | الوظيفة |
| --- | --- |
| `users` | بيانات الحساب، الأفاتار (`avatar_url`)، لغة التعلم، اللغة الأم، المستوى، الهدف، نقاط `xp`، والـ `streak` |
| `lesson_progress` | نسبة إنجاز كل درس لكل لغة (`0..100%`) وتاريخ الإكمال |
| `game_scores` | نتائج لعبة `Letter Catch` وعدد الكلمات المحلولة والـ XP المكتسب |
| `quiz_attempts` | محاولات ودرجات الاختبارات وحالة النجاح |
| `daily_activities` | عدد ثواني التدريب اليومي لحساب الـ Streak الأسبوعي |
| `tutor_chat_sessions` & `tutor_chat_messages` | جلسات محادثات الطالب مع الـ AI Tutor ورسائلها وترجماتها |
| `lessons`, `quizzes`, `quiz_questions`, `ai_conversations` | جداول المنهج وسجل المحادثات التقريري |

---

## 3. كيف يعمل الموديل المحلي (Ollama + `qwen3:4b-instruct`)؟

1. **التشغيل المحلي (Local Inference)**:
   - يعمل محرك **Ollama** كخدمة محلية على جهازك على المنفذ `http://127.0.0.1:11434`.
   - يشغّل نموذج **`qwen3:4b-instruct`** (نموذج لغوي بـ 4 مليار معامل مضغوط ومُحسّن للمحادثات والتعليمات) مباشرة على كارت الشاشة/المعالج بدون أي تكلفة أو مفاتيح API مدفوعة.
2. **هندسة البرومبت والسياق (`frontend/src/lib/ollamaTutor.ts`)**:
   - عند إرسال الطالب لرسالة (نصية أو صوتية)، يقوم النظام ببناء `system prompt` ديناميكي يحتوي على:
     - دور المدرس في السيناريو المختار (مثلاً `Barista` في مقهى، أو موظف مطار في `Travel`).
     - اللغة التي يتعلمها الطالب (`Target Language`) ومستواه (`Beginner / Intermediate / Advanced`).
     - لغة الطالب الأم (`Native Language` مثل العربية) لإرفاق الترجمة.
   - يُرسل الطلب إلى `POST /api/chat` مع آخر 12 رسالة من المحادثة للحفاظ على السياق، وبإعدادات:
     - `stream: true` (بث لحظي للكلمات كلمة بكلمة)
     - `num_ctx: 4096`، `temperature: 0.7`، `num_predict: 200`
3. **الفصل الذكي بين النطق والترجمة (`REPLY` vs `TRANSLATION`)**:
   - يخرج الموديل السطر الأول `REPLY:` بلغة التعلم، والسطر الثاني `TRANSLATION:` باللغة الأم.
   - أثناء البث اللحظي، بمجرد اكتمال أول جملة في `REPLY:` يتم إرسالها فوراً إلى طابور النطق الصوتي (`Kokoro / Edge / Piper TTS`) ليبدأ المدرس بالكلام دون انتظار نهاية الفقرة، بينما تظهر الترجمة العربية بهدوء أسفل الفقاعة دون أن تُقرأ صوتياً.

---

## 4. كيف تجعل نسخة Vercel أونلاين تتصل بالموديل المحلي على جهازك؟ (Cloudflare Tunnel Demo)

### الفكرة ببساطة
الموقع المرفوع على **Vercel** يعمل ببروتوكول آمن `HTTPS` على الإنترنت، لذلك يمنع المتصفح اتصاله مباشرة بـ `http://localhost:11434` على جهازك.
الحل هو **Cloudflare Quick Tunnel (`cloudflared`)** المجهز لك في المشروع: يقوم بإنشاء رابط `HTTPS` آمن وعام (`https://xxxx.trycloudflare.com`) يوجّه الطلبات من موقع Vercel مباشرة إلى بوابة جهازك المحلية التي تربط (**Ollama + سيرفر الصوت + قاعدة بيانات Laravel**) معاً في نفق واحد فقط!

```text
[Vercel Website (HTTPS)]
        │
        ▼  (HTTPS Request to https://xxxx.trycloudflare.com)
[Cloudflare Quick Tunnel]
        │
        ▼  (Forwards to your laptop 127.0.0.1:8010)
[Local Async Gateway (FastAPI)]
   ├──► /api/ollama/*  ──► Local Ollama (qwen3:4b-instruct on :11434)
   ├──► /api/voice/*   ──► Local Faster-Whisper STT & Kokoro/Edge TTS (:8010)
   └──► /api/*         ──► Local Laravel 12 + SQLite Database (:8080)
```

### خطوات تشغيل الديمو مع Vercel (في أقل من دقيقة!)

1. **شغّل سكربت التانيل الجاهز على جهازك**:
   افتح PowerShell في المجلد الرئيسي للمشروع وشغّل:
   ```powershell
   .\start-cloudflare-tunnel.ps1
   ```
   السكربت سيقوم تلقائياً بـ:
   - التأكد من تشغيل **Ollama** مع تفعيل `OLLAMA_ORIGINS="*"`
   - تشغيل **Laravel 12 API** على بورت `8090`
   - تشغيل **Voice & Async Gateway** على بورت `8010`
   - فتح **Cloudflare Tunnel** وطباعة رابط مثل:
     `https://random-words-here.trycloudflare.com`

2. **اربط موقع Vercel بالرابط فوراً (بدون إعادة رفع أو Rebuild لـ Vercel!)**:
   لديك طريقتان سهلتان جداً:
   - **الطريقة الأولى (الأسرع يوم تصوير الديمو — بضغطة واحدة)**:
     افتح رابط موقعك على Vercel وأضف في آخره `?tunnel=` متبوعاً برابط كلاود فلير:
     ```text
     https://YOUR-PROJECT.vercel.app/?tunnel=https://random-words-here.trycloudflare.com
     ```
     سيحفظ المتصفح الرابط تلقائياً ويتصل فوراً بـ Ollama والداتا بيز والصوت على جهازك!
   - **الطريقة الثانية (من داخل واجهة الموقع)**:
     افتح صفحة **Profile** في موقعك على Vercel، وفي مربع **Live Tunnel (Vercel Demo)** الصق الرابط `https://random-words-here.trycloudflare.com` واضغط **Apply**.
   - *(اختياري)* لو عندك Custom Domain ثابت في Cloudflare، يمكنك وضعه كمتغير بيئة `VITE_LARAVEL_URL` في إعدادات Vercel.

---

## 5. خطوات التشغيل المحلي الكامل (من الفلاشة بدون إنترنت / بدون Vercel)

1. شغّل من المجلد الرئيسي:
   ```powershell
   .\start-local.ps1
   ```
2. افتح المتصفح على:
   `http://localhost:5173`
3. سجّل دخول بالحساب الجاهز:
   - البريد: `asem@easytalk.ai`
   - كلمة المرور: `password123`
   أو أنشئ حساباً جديداً من صفحة **Sign up** وجرّب الدروس، الألعاب، الليدربورد، تعديل الأفاتار، ومحادثة المدرس الذكي بالصوت والكتابة!
