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
export const backend = import.meta.env.VITE_LARAVEL_URL?.replace(/\/$/, "");
export async function api<T>(route: string, data?: unknown): Promise<T> {
  const headers: Record<string, string> = {
    Accept: "application/json",
    "Content-Type": "application/json",
  };
  if (data) {
    await fetch(backend + "/sanctum/csrf-cookie", { credentials: "include" });
    headers["X-XSRF-TOKEN"] = decodeURIComponent(
      document.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]+)/)?.[1] ?? "",
    );
  }
  const res = await fetch(backend + route, {
    method: data ? "POST" : "GET",
    credentials: "include",
    headers,
    body: JSON.stringify(data),
  });
  const body = res.status === 204 ? null : await res.json();
  if (!res.ok) throw Error(body?.message || "Request failed");
  return body;
}
