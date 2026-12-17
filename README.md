# EasyTalk AI

Use Node 22.12+ and run `npm ci`, then `npm run dev`. Run `npm run build` for type checking and a static production build in dist. Serve index.html for browser history routes.

## Frontend

The project includes TypeScript, Tailwind 3, PostCSS and shadcn configuration. Global styles live in src/index.css. The @ alias points to src. Keep shared components in src/components/ui so the shadcn CLI and the supplied imports resolve consistently. To add a primitive, run `npx shadcn@latest add dialog`. For a fresh Vite React TS project install tailwindcss@3, postcss, autoprefixer and typescript as dev dependencies, run `npx tailwindcss init -p`, configure src in the Tailwind content paths and @ in tsconfig and Vite, then run `npx shadcn@latest init`. This checkout is already configured.

Both supplied components are in src/components/ui and their original demos are in src/examples. The folder contents open practice routes. The voice visualizer follows browser recognition and playback states. Voice input requires a supported browser, microphone permission and localhost or HTTPS. Browser speech services may process audio remotely.

## Demo and Laravel

Without VITE_LARAVEL_URL, use sample registration or login details only. There is no access control. Local storage holds preferences, lesson progress, latest quiz results and speaking time on this device across demo sessions. Speaking time estimates recognition duration for successful dictations. English practice shows Spanish translations. Other languages show English. Tutor prompts, feedback, quiz tips, portraits and social proof are illustrative. Replace sample endorsements before launch.

Set VITE_LARAVEL_URL to the Laravel origin in .env.local and restart Vite. See src/config/laravelRoutes.ts for paths and the generic GET and POST client. Configure Sanctum stateful domains, credentialed CORS, shared session cookie domain and JSON responses. The client fetches /sanctum/csrf-cookie before POST requests.

- POST /register accepts name, email, password, password_confirmation. After signup POST /onboarding/language saves language, level and goal. POST /login accepts email and password. POST /logout ends the session.
- GET /auth/google/redirect and /auth/apple/redirect initiate provider login. Configure provider callbacks server-side.
- POST /chat accepts messages, message, language and topic. Return JSON with text and optional translation and feedback.
- Dashboard, lessons, quiz and profile data remain local. Replace local state with authenticated API resources, hydrate the current user, enforce server-side authorization and scope progress by user before deploying real accounts.

The stock images are locally hosted Unsplash photos. The header uses the original logo with CSS masking for navy lettering on white.


