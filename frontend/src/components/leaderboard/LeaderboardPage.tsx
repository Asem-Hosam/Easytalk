import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { Award, Flame, Shield, Trophy, Zap } from "lucide-react";
import {
  apiFetchLeaderboard,
  routes as r,
  type LeaderboardResponse,
} from "@/config/laravelRoutes";

export interface LeaderboardPageProps {
  lang: number;
  name: string;
  avatarUrl: string;
  completedLessons: number;
}

const FALLBACK_PLAYERS = [
  {
    name: "Aya Chekhab",
    xp: 640,
    streak: 7,
    avatar:
      "https://api.dicebear.com/9.x/micah/svg?seed=AyaChekhab&hair=full&hairColor=2c1b18&baseColor=f9c9b6&eyes=round&shirt=collared&shirtColor=5c3a21&mouth=smile&facialHairProbability=0&glassesProbability=0&backgroundColor=c7d2fe",
  },
  {
    name: "Ahmed Jamal",
    xp: 510,
    streak: 4,
    avatar:
      "https://api.dicebear.com/9.x/micah/svg?seed=AhmedJamal&hair=fonze&hairColor=2c1b18&baseColor=f9c9b6&eyes=round&facialHairProbability=0&earringsProbability=0&shirt=collared&shirtColor=1f2937&mouth=smile&glassesProbability=0&backgroundColor=bae6fd",
  },
  {
    name: "Lina Haddad",
    xp: 390,
    streak: 3,
    avatar:
      "https://api.dicebear.com/11.x/notionists/svg?seed=Lina&backgroundColor=fbcfe8",
  },
  {
    name: "Omar Tazi",
    xp: 290,
    streak: 2,
    avatar:
      "https://api.dicebear.com/11.x/notionists/svg?seed=Omar&backgroundColor=bbf7d0",
  },
  {
    name: "Nadia Kettani",
    xp: 210,
    streak: 1,
    avatar:
      "https://api.dicebear.com/11.x/notionists/svg?seed=Nadia&backgroundColor=ddd6fe",
  },
];

function LeagueShields() {
  return (
    <div className="relative mx-auto mb-5 flex h-28 w-52 items-center justify-center">
      <div className="flex h-20 w-16 -mr-3 -rotate-12 items-center justify-center rounded-2xl border-[2px] border-b-[5px] border-[#9a5b32] bg-[#d98a54] shadow-sm">
        <Shield size={24} className="text-[#7c3f18]" />
      </div>

      <div className="relative z-10 flex h-24 w-20 -translate-y-2 items-center justify-center rounded-2xl border-[2px] border-b-[6px] border-[#d97706] bg-[#fbbf24] shadow-md">
        <Trophy size={32} className="text-[#92400e]" />
      </div>

      <div className="flex h-20 w-16 -ml-3 rotate-12 items-center justify-center rounded-2xl border-[2px] border-b-[5px] border-[#94a3b8] bg-[#cbd5e1] shadow-sm">
        <Award size={24} className="text-[#475569]" />
      </div>
    </div>
  );
}

export function LeaderboardPage({
  name,
  avatarUrl,
  completedLessons,
}: LeaderboardPageProps) {
  const reduced = useReducedMotion();
  const [remote, setRemote] = useState<LeaderboardResponse | null>(null);

  useEffect(() => {
    let active = true;
    apiFetchLeaderboard()
      .then((res) => {
        if (active && res) setRemote(res);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [completedLessons, name, avatarUrl]);

  const requiredLessons = remote?.required_lessons ?? 3;
  const effectiveCompleted = Math.max(
    completedLessons,
    remote?.completed_lessons ?? 0,
  );
  const remaining = Math.max(0, requiredLessons - effectiveCompleted);
  const unlocked = Boolean(remote?.unlocked) || remaining === 0;
  const userXp = remote?.user_xp ?? effectiveCompleted * 120;

  const ranked =
    remote && remote.standings.length > 0
      ? remote.standings
      : unlocked
        ? [
            ...FALLBACK_PLAYERS.map((p) => ({ ...p, isSelf: false })),
            {
              name: name || "Learner",
              xp: userXp,
              streak: 1,
              avatar: avatarUrl,
              isSelf: true,
            },
          ]
            .sort((a, b) => b.xp - a.xp)
            .map((p, idx) => ({ ...p, rank: idx + 1 }))
        : [];

  const selfEntry = ranked.find((r) => r.isSelf);
  const displayRank = remote?.user_rank ?? selfEntry?.rank ?? null;

  return (
    <div className="mx-auto grid w-full max-w-[980px] grid-cols-1 gap-8 py-2 lg:grid-cols-[1fr_320px] lg:items-start">
      {/* Main Column */}
      <motion.div
        initial={reduced ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="w-full"
      >
        {!unlocked ? (
          <>
            <div className="flex flex-col items-center py-6 text-center">
              <LeagueShields />
              <h2 className="text-2xl font-extrabold tracking-tight text-[var(--foreground)]">
                Unlock Leaderboards!
              </h2>
              <p className="mt-1.5 text-sm font-medium text-[var(--muted-foreground)]">
                Complete {remaining} more{" "}
                {remaining === 1 ? "lesson" : "lessons"} to start competing
              </p>
              <Link
                to={r.lessons}
                className="mt-5 inline-flex items-center justify-center rounded-2xl border-[1.5px] border-b-[4px] border-[var(--border)] bg-[var(--card)] px-7 py-3 text-xs font-extrabold uppercase tracking-wider text-[#0ea5e9] transition-all hover:-translate-y-0.5 hover:border-[#0ea5e9] active:translate-y-0.5 active:border-b-[2px]"
              >
                START A LESSON
              </Link>
            </div>

            {/* Locked Preview Skeleton Rows */}
            <div className="mt-4 space-y-3" aria-hidden="true">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <div
                  key={i}
                  className="flex items-center justify-between gap-4 rounded-2xl px-4 py-2.5 opacity-60"
                >
                  <div className="flex items-center gap-4">
                    <span className="h-2.5 w-2.5 rounded-full bg-[var(--border)]" />
                    <div className="h-11 w-11 rounded-full bg-[var(--muted)] border border-[var(--border)]" />
                    <span
                      className="h-3.5 rounded-full bg-[var(--muted)]"
                      style={{ width: i % 2 === 0 ? 110 : 155 }}
                    />
                  </div>
                  <span className="h-3.5 w-14 rounded-full bg-[var(--muted)]" />
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-2xl font-extrabold text-[var(--foreground)]">
                  Gold League
                </h2>
                <p className="text-xs font-semibold text-[var(--muted-foreground)]">
                  Live XP standings ·{" "}
                  {displayRank
                    ? `Your rank: #${displayRank}`
                    : "Top learners advance"}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {displayRank && (
                  <span className="inline-flex items-center gap-1 rounded-xl border-[1.5px] border-b-[3px] border-[#4f46e5] bg-[#4f46e5] px-3 py-1.5 text-xs font-extrabold text-white">
                    Rank #{displayRank}
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5 rounded-xl border-[1.5px] border-b-[3px] border-[#d97706] bg-[#fbbf24] px-3 py-1.5 text-xs font-extrabold text-[#78350f]">
                  <Trophy size={14} />
                  {userXp} XP
                </span>
              </div>
            </div>

            <div className="space-y-2.5">
              {ranked.map((p, idx) => {
                const rankNum = p.rank ?? idx + 1;
                const isSelf = Boolean(p.isSelf);
                return (
                  <div
                    key={`${p.name}-${rankNum}`}
                    className={
                      "flex items-center justify-between gap-4 rounded-2xl border-[1.5px] border-b-[4px] px-4 py-3 " +
                      (isSelf
                        ? "border-[#4f46e5] bg-[#4f46e5]/10"
                        : "border-[var(--border)] bg-[var(--card)]")
                    }
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span
                        className={
                          "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-black " +
                          (rankNum === 1
                            ? "bg-[#fbbf24] text-[#78350f]"
                            : rankNum === 2
                              ? "bg-[#cbd5e1] text-[#334155]"
                              : rankNum === 3
                                ? "bg-[#d98a54] text-white"
                                : "text-[var(--muted-foreground)]")
                        }
                      >
                        {rankNum}
                      </span>
                      <img
                        src={p.avatar}
                        alt=""
                        className="h-10 w-10 shrink-0 rounded-xl border border-[var(--border)] object-cover"
                      />
                      <div className="min-w-0">
                        <span className="block truncate text-sm font-extrabold text-[var(--foreground)]">
                          {p.name} {isSelf && "(You)"}
                        </span>
                        {p.streak > 0 && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--muted-foreground)]">
                            <Flame size={11} className="text-orange-500" />
                            {p.streak} day streak
                          </span>
                        )}
                      </div>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1 text-xs font-extrabold text-[var(--muted-foreground)]">
                      <Zap size={13} className="text-amber-500" />
                      {p.xp} XP
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </motion.div>

      {/* Right Info Card */}
      <div className="w-full">
        <div className="flex items-center justify-between gap-4 rounded-2xl border-[1.5px] border-b-[4px] border-[var(--border)] bg-[var(--card)] p-5">
          <div className="space-y-2">
            <span className="block text-[11px] font-extrabold uppercase tracking-wider text-[var(--muted-foreground)]">
              WHAT ARE LEADERBOARDS?
            </span>
            <h3 className="text-base font-extrabold leading-snug text-[var(--foreground)]">
              Do lessons. Earn XP. Compete.
            </h3>
            <p className="text-xs leading-relaxed text-[var(--muted-foreground)]">
              Earn XP through lessons, quizzes, AI Tutor conversations, and
              Letter Catch games to climb your weekly rank.
            </p>
          </div>
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border-[1.5px] border-b-[4px] border-[#047857] bg-[#10b981] text-white">
            <Trophy size={26} />
          </div>
        </div>
      </div>
    </div>
  );
}
