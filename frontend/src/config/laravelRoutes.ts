export const routes = {
  home: "/",
  login: "/login",
  register: "/register",
  onboarding: "/onboarding/language",
  dashboard: "/dashboard",
  lessons: "/lessons",
  lesson: (id: string | number) => "/lessons/" + id,
  chat: "/chat",
  quizzes: "/quizzes",
  quiz: (id: string | number) => "/quizzes/" + id,
  letterCatch: "/games/letter-catch",
  leaderboard: "/leaderboard",
  profile: "/profile",
  logout: "/logout",
  social: (provider: string) => "/auth/" + provider + "/redirect",
};

const TUNNEL_STORAGE_KEY = "easytalk_tunnel_url";
const TOKEN_STORAGE_KEY = "easytalk_auth_token";

// Allow setting ?tunnel=https://xxxx.trycloudflare.com on Vercel without redeploying!
if (typeof window !== "undefined") {
  const params = new URLSearchParams(window.location.search);
  const paramTunnel = params.get("tunnel") || params.get("backend");
  if (paramTunnel) {
    if (paramTunnel === "reset" || paramTunnel === "clear") {
      localStorage.removeItem(TUNNEL_STORAGE_KEY);
    } else if (/^https?:\/\//i.test(paramTunnel.trim())) {
      localStorage.setItem(
        TUNNEL_STORAGE_KEY,
        paramTunnel.trim().replace(/\/+$/, ""),
      );
    }
  }
}

export function getStoredTunnelUrl(): string {
  if (typeof window === "undefined") return "";
  return (localStorage.getItem(TUNNEL_STORAGE_KEY) || "").replace(/\/+$/, "");
}

export function setStoredTunnelUrl(url: string): void {
  const clean = url.trim().replace(/\/+$/, "");
  if (!clean) {
    localStorage.removeItem(TUNNEL_STORAGE_KEY);
  } else {
    localStorage.setItem(TUNNEL_STORAGE_KEY, clean);
  }
}

// A tutor-only demo must never receive account credentials or progress.
const tutorOnly = /^https:\/\/[a-z0-9.-]+\.(?:pinggy\.net|pinggy-free\.link|lhr\.life|trycloudflare\.com)\/[a-f0-9]{48}$/i;
export function tutorHeaders(base: string): Record<string, string> {
  return /^https:\/\/[a-z0-9.-]+\.(?:pinggy\.net|pinggy-free\.link)\//i.test(base)
    ? { "X-Pinggy-No-Screen": "true" }
    : {};
}

function getRemoteGatewayOrigin(forTutor = false): string {
  const runtimeTunnel = getStoredTunnelUrl();
  if (runtimeTunnel && (forTutor || !tutorOnly.test(runtimeTunnel))) return runtimeTunnel;

  const envLaravel = (import.meta.env.VITE_LARAVEL_URL || "")
    .trim()
    .replace(/\/+$/, "");
  if (/^https?:\/\//i.test(envLaravel)) {
    return envLaravel.replace(/\/api$/i, "");
  }
  return "";
}

export function getApiBase(): string {
  const remote = getRemoteGatewayOrigin();
  if (remote) return `${remote}/api`;

  const envLaravel = (import.meta.env.VITE_LARAVEL_URL || "")
    .trim()
    .replace(/\/+$/, "");
  if (envLaravel) {
    return envLaravel.endsWith("/api") ? envLaravel : `${envLaravel}/api`;
  }

  if (
    typeof window !== "undefined" &&
    (window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1")
  ) {
    return "/api";
  }
  return "";
}

export function getOllamaBaseUrl(): string {
  const remote = getRemoteGatewayOrigin(true);
  if (remote) return `${remote}/api/ollama`;

  const envOllama = (import.meta.env.VITE_OLLAMA_URL || "")
    .trim()
    .replace(/\/+$/, "");
  if (envOllama) return envOllama;
  return "/ollama";
}

export function getVoiceBaseUrl(): string {
  const remote = getRemoteGatewayOrigin(true);
  if (remote) return `${remote}/api/voice`;

  const envVoice = (import.meta.env.VITE_VOICE_SERVER_URL || "")
    .trim()
    .replace(/\/+$/, "");
  if (envVoice) return envVoice;
  return "/voice-api";
}

export const backend = getRemoteGatewayOrigin() || import.meta.env.VITE_LARAVEL_URL?.replace(/\/$/, "") || "";

export function getAuthToken(): string {
  if (typeof window === "undefined") return "";
  return localStorage.getItem(TOKEN_STORAGE_KEY) || "";
}

export function setAuthToken(token: string | null): void {
  if (typeof window === "undefined") return;
  if (token) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

export interface BackendUser {
  id: number;
  name: string;
  email: string;
  avatar_url: string;
  learning_lang: number;
  native_lang: number;
  courses: number[];
  proficiency_level: string;
  learning_goal: string;
  xp: number;
  streak: number;
  rank: number;
  completed_lessons: number;
  letter_catch_high_score: number;
  progress_by_lang?: Record<string, number[]>;
  activity_map?: Record<string, number>;
}

export function hydrateLocalStorageFromUser(user: BackendUser): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem("easytalk_user", JSON.stringify(user));
    if (user.progress_by_lang) {
      for (const [langKey, arr] of Object.entries(user.progress_by_lang)) {
        if (Array.isArray(arr)) {
          localStorage.setItem("progress" + langKey, JSON.stringify(arr));
        }
      }
    }
    if (user.activity_map) {
      for (const [isoKey, secs] of Object.entries(user.activity_map)) {
        // isoKey format: time{lang}{YYYY-MM-DD} -> convert to toDateString() key used by Dashboard
        const match = isoKey.match(/^time(\d+)(\d{4}-\d{2}-\d{2})$/);
        if (match) {
          const [, langIdx, ymd] = match;
          const [y, m, d] = ymd.split("-").map(Number);
          const dateObj = new Date(y, m - 1, d);
          localStorage.setItem(
            `time${langIdx}${dateObj.toDateString()}`,
            String(secs),
          );
        }
      }
    }
  } catch {
    // ignore storage quota errors
  }
}

export async function apiRequest<T>(
  path: string,
  options: { method?: "GET" | "POST" | "PUT" | "DELETE"; body?: unknown } = {},
): Promise<T> {
  const base = getApiBase();
  if (!base) {
    throw new Error("Backend API is not configured.");
  }

  const headers: Record<string, string> = {
    Accept: "application/json",
  };
  const token = getAuthToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  const res = await fetch(`${base}${path}`, {
    method: options.method ?? (options.body !== undefined ? "POST" : "GET"),
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  if (res.status === 204) return null as T;

  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    const firstValidationErr =
      body?.errors && typeof body.errors === "object"
        ? (Object.values(body.errors).flat()[0] as string | undefined)
        : undefined;
    throw new Error(firstValidationErr || body?.message || "Request failed");
  }
  return body as T;
}

// Legacy helper preserved for backwards compatibility
export async function api<T>(route: string, data?: unknown): Promise<T> {
  return apiRequest<T>(route, {
    method: data !== undefined ? "POST" : "GET",
    body: data,
  });
}

export interface AuthResponse {
  token: string;
  user: BackendUser;
}

export async function apiRegister(payload: {
  name: string;
  email: string;
  password: string;
  learning_lang?: number;
  native_lang?: number;
  avatar_url?: string;
}): Promise<AuthResponse> {
  const res = await apiRequest<AuthResponse>("/auth/register", {
    method: "POST",
    body: payload,
  });
  setAuthToken(res.token);
  hydrateLocalStorageFromUser(res.user);
  return res;
}

export async function apiLogin(payload: {
  email: string;
  password: string;
}): Promise<AuthResponse> {
  const res = await apiRequest<AuthResponse>("/auth/login", {
    method: "POST",
    body: payload,
  });
  setAuthToken(res.token);
  hydrateLocalStorageFromUser(res.user);
  return res;
}

export async function apiFetchMe(): Promise<BackendUser> {
  const res = await apiRequest<{ user: BackendUser }>("/auth/me");
  hydrateLocalStorageFromUser(res.user);
  return res.user;
}

export async function apiLogout(): Promise<void> {
  try {
    if (getAuthToken() && getApiBase()) {
      await apiRequest("/auth/logout", { method: "POST", body: {} });
    }
  } finally {
    setAuthToken(null);
    localStorage.removeItem("easytalk_user");
  }
}

export async function apiUpdateProfile(payload: {
  name?: string;
  avatar_url?: string;
  learning_lang?: number;
  native_lang?: number;
  courses?: number[];
  proficiency_level?: string;
  learning_goal?: string;
}): Promise<BackendUser | null> {
  if (!getAuthToken() || !getApiBase()) return null;
  const res = await apiRequest<{ user: BackendUser }>("/profile", {
    method: "PUT",
    body: payload,
  });
  hydrateLocalStorageFromUser(res.user);
  return res.user;
}

export async function apiSaveLessonProgress(payload: {
  lang_index: number;
  lesson_index: number;
  progress: number;
  seconds?: number;
}): Promise<BackendUser | null> {
  if (!getAuthToken() || !getApiBase()) return null;
  const res = await apiRequest<{ user: BackendUser }>("/progress/lesson", {
    method: "POST",
    body: payload,
  });
  hydrateLocalStorageFromUser(res.user);
  return res.user;
}

export async function apiRecordActivity(
  lang_index: number,
  seconds: number,
): Promise<BackendUser | null> {
  if (!getAuthToken() || !getApiBase() || seconds <= 0) return null;
  const res = await apiRequest<{ user: BackendUser }>("/progress/activity", {
    method: "POST",
    body: { lang_index, seconds },
  });
  hydrateLocalStorageFromUser(res.user);
  return res.user;
}

export async function apiSaveGameScore(payload: {
  game_key?: string;
  lang_index: number;
  score: number;
  words_solved: number;
}): Promise<{ xp_awarded: number; user: BackendUser } | null> {
  if (!getAuthToken() || !getApiBase()) return null;
  const res = await apiRequest<{ xp_awarded: number; user: BackendUser }>(
    "/progress/game",
    {
      method: "POST",
      body: payload,
    },
  );
  hydrateLocalStorageFromUser(res.user);
  return res;
}

export async function apiSaveQuizAttempt(payload: {
  quiz_key: string;
  lang_index: number;
  score: number;
  total_questions: number;
}): Promise<BackendUser | null> {
  if (!getAuthToken() || !getApiBase()) return null;
  const res = await apiRequest<{ user: BackendUser }>("/progress/quiz", {
    method: "POST",
    body: payload,
  });
  hydrateLocalStorageFromUser(res.user);
  return res.user;
}

export interface LeaderboardStanding {
  rank: number;
  id: number;
  name: string;
  avatar: string;
  xp: number;
  streak: number;
  learning_lang: number;
  isSelf: boolean;
}

export interface LeaderboardResponse {
  required_lessons: number;
  completed_lessons: number;
  unlocked: boolean;
  user_rank: number | null;
  user_xp: number;
  total_learners: number;
  standings: LeaderboardStanding[];
}

export async function apiFetchLeaderboard(): Promise<LeaderboardResponse | null> {
  if (!getApiBase()) return null;
  return apiRequest<LeaderboardResponse>("/leaderboard");
}

export interface ApiTutorChatMessage {
  id: string;
  user?: boolean;
  text: string;
  translation?: string;
  feedback?: string;
  correction?: string;
}

export interface ApiTutorChatSession {
  id: string;
  title: string;
  scenarioId: number;
  lang: number;
  updatedAt: number;
  messages: ApiTutorChatMessage[];
}

export async function apiFetchTutorChats(): Promise<ApiTutorChatSession[] | null> {
  if (!getAuthToken() || !getApiBase()) return null;
  const res = await apiRequest<{ chats: ApiTutorChatSession[] }>("/tutor/chats");
  return res.chats;
}

export async function apiUpsertTutorChat(
  session: ApiTutorChatSession,
): Promise<ApiTutorChatSession | null> {
  if (!getAuthToken() || !getApiBase()) return null;
  const res = await apiRequest<{
    chat: ApiTutorChatSession;
    user: BackendUser;
  }>("/tutor/chats", {
    method: "POST",
    body: session,
  });
  hydrateLocalStorageFromUser(res.user);
  return res.chat;
}

export async function apiDeleteTutorChat(clientUid: string): Promise<void> {
  if (!getAuthToken() || !getApiBase()) return;
  await apiRequest(`/tutor/chats/${encodeURIComponent(clientUid)}`, {
    method: "DELETE",
  });
}
