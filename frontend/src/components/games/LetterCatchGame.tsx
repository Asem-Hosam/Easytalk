import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Coffee,
  Droplets,
  Ear,
  Eye,
  Gamepad2,
  Heart,
  Home,
  Music,
  Plane,
  Play,
  RotateCcw,
  Smile,
  Sun,
  TrainFront,
  Trophy,
  Users,
  Volume2,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { playPronunciation } from "@/lib/pronunciation";
import { apiSaveGameScore } from "@/config/laravelRoutes";
import { names } from "@/data";

interface ConceptItem {
  icon: LucideIcon;
  targets: {
    en: string;
    es: string;
    fr: string;
    de: string;
    tr: string;
  };
  meanings: [string, string, string, string, string, string]; // 0:en, 1:ar, 2:es, 3:fr, 4:de, 5:tr
}

interface FallingLetter {
  id: number;
  char: string;
  x: number;
  y: number;
  speed: number;
  isTrap: boolean;
  colorIdx: number;
}

interface FlyingTile {
  id: number;
  char: string;
  colorIdx: number;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
}

const CONCEPTS: ConceptItem[] = [
  {
    icon: Coffee,
    targets: { en: "COFFEE", es: "CAFE", fr: "CAFE", de: "KAFFEE", tr: "KAHVE" },
    meanings: ["Coffee", "قهوة", "Café", "Café", "Kaffee", "Kahve"],
  },
  {
    icon: Droplets,
    targets: { en: "WATER", es: "AGUA", fr: "EAU", de: "WASSER", tr: "SU" },
    meanings: ["Water", "ماء", "Agua", "Eau", "Wasser", "Su"],
  },
  {
    icon: BookOpen,
    targets: { en: "BOOK", es: "LIBRO", fr: "LIVRE", de: "BUCH", tr: "KITAP" },
    meanings: ["Book", "كتاب", "Libro", "Livre", "Buch", "Kitap"],
  },
  {
    icon: Home,
    targets: { en: "HOUSE", es: "CASA", fr: "MAISON", de: "HAUS", tr: "EV" },
    meanings: ["House", "منزل", "Casa", "Maison", "Haus", "Ev"],
  },
  {
    icon: TrainFront,
    targets: { en: "TRAIN", es: "TREN", fr: "TRAIN", de: "ZUG", tr: "TREN" },
    meanings: ["Train", "قطار", "Tren", "Train", "Zug", "Tren"],
  },
  {
    icon: Sun,
    targets: { en: "SUN", es: "SOL", fr: "SOLEIL", de: "SONNE", tr: "GUNES" },
    meanings: ["Sun", "شمس", "Sol", "Soleil", "Sonne", "Güneş"],
  },
  {
    icon: Users,
    targets: { en: "FRIEND", es: "AMIGO", fr: "AMI", de: "FREUND", tr: "ARKADAS" },
    meanings: ["Friend", "صديق", "Amigo", "Ami", "Freund", "Arkadaş"],
  },
  {
    icon: Music,
    targets: { en: "MUSIC", es: "MUSICA", fr: "MUSIQUE", de: "MUSIK", tr: "MUZIK" },
    meanings: ["Music", "موسيقى", "Música", "Musique", "Musik", "Müzik"],
  },
  {
    icon: Plane,
    targets: { en: "AIRPORT", es: "AEROPUERTO", fr: "AEROPORT", de: "FLUGHAFEN", tr: "HAVALIMANI" },
    meanings: ["Airport", "مطار", "Aeropuerto", "Aéroport", "Flughafen", "Havalimanı"],
  },
  {
    icon: Smile,
    targets: { en: "SMILE", es: "SONRISA", fr: "SOURIRE", de: "LACHELN", tr: "GULUMSEME" },
    meanings: ["Smile", "ابتسامة", "Sonrisa", "Sourire", "Lächeln", "Gülümseme"],
  },
];

const TILE_COLORS = [
  { bg: "#4f46e5", border: "#3730a3", text: "#ffffff" }, // Indigo
  { bg: "#0ea5e9", border: "#0369a1", text: "#ffffff" }, // Sky
  { bg: "#10b981", border: "#047857", text: "#ffffff" }, // Emerald
  { bg: "#f43f5e", border: "#be123c", text: "#ffffff" }, // Rose
  { bg: "#ffb703", border: "#b45309", text: "#18181b" }, // Amber/Yellow
  { bg: "#ec4899", border: "#be185d", text: "#ffffff" }, // Pink
  { bg: "#14b8a6", border: "#0f766e", text: "#ffffff" }, // Teal
  { bg: "#7c3aed", border: "#5b21b6", text: "#ffffff" }, // Violet
];

function getTargetWord(c: ConceptItem, lang: number): string {
  if (lang === 6) return c.targets.es;
  if (lang === 7) return c.targets.fr;
  if (lang === 8) return c.targets.de;
  if (lang === 9) return c.targets.tr;
  return c.targets.en;
}

function playChime(type: "good" | "bad" | "win") {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    const now = ctx.currentTime;
    if (type === "good") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.exponentialRampToValueAtTime(783.99, now + 0.12);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.start(now);
      osc.stop(now + 0.18);
    } else if (type === "win") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.setValueAtTime(659.25, now + 0.08);
      osc.frequency.setValueAtTime(783.99, now + 0.16);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
      osc.start(now);
      osc.stop(now + 0.34);
    } else {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(210, now);
      osc.frequency.exponentialRampToValueAtTime(120, now + 0.16);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.start(now);
      osc.stop(now + 0.2);
    }
  } catch {
    // Ignore audio context restrictions
  }
}

const DECOYS = "AEIOURSTLNMPDKBFGHV";

export function LetterCatchGame({
  lang,
  nativeLang,
}: {
  lang: number;
  nativeLang: number;
}) {
  const words = useMemo(
    () =>
      CONCEPTS.map((c) => ({
        word: getTargetWord(c, lang),
        meaning: c.meanings[nativeLang] ?? c.meanings[0],
        icon: c.icon,
      })),
    [lang, nativeLang],
  );

  const [phase, setPhase] = useState<"ready" | "playing" | "gameover">("ready");
  const [listeningMode, setListeningMode] = useState(false);
  const [wordIdx, setWordIdx] = useState(0);
  const [caughtCount, setCaughtCount] = useState(0);
  const [caughtColors, setCaughtColors] = useState<number[]>([]);
  const [flyingTiles, setFlyingTiles] = useState<FlyingTile[]>([]);
  const [hearts, setHearts] = useState(3);
  const [score, setScore] = useState(0);
  const [wordsSolved, setWordsSolved] = useState(0);
  const [basketX, setBasketX] = useState(50);
  const [letters, setLetters] = useState<FallingLetter[]>([]);
  const [feedback, setFeedback] = useState<{
    text: string;
    tone: "good" | "bad" | "bonus";
  } | null>(null);

  const arenaRef = useRef<HTMLDivElement>(null);
  const slotRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const basketRef = useRef(50);
  const caughtRef = useRef(0);
  const heartsRef = useRef(3);
  const wordStartRef = useRef(Date.now());
  const nextIdRef = useRef(1);
  const keysRef = useRef<{ left: boolean; right: boolean }>({
    left: false,
    right: false,
  });

  const current = words[wordIdx % words.length];
  const targetWord = current.word;
  const PromptIcon = current.icon;

  useEffect(() => {
    setCaughtCount(0);
    setCaughtColors([]);
    setFlyingTiles([]);
    caughtRef.current = 0;
    setLetters([]);
  }, [lang]);

  useEffect(() => {
    basketRef.current = basketX;
  }, [basketX]);

  useEffect(() => {
    caughtRef.current = caughtCount;
  }, [caughtCount]);

  useEffect(() => {
    heartsRef.current = hearts;
  }, [hearts]);

  const showToast = useCallback(
    (text: string, tone: "good" | "bad" | "bonus") => {
      setFeedback({ text, tone });
      window.setTimeout(() => {
        setFeedback((cur) => (cur?.text === text ? null : cur));
      }, 1100);
    },
    [],
  );

  const startGame = () => {
    setWordIdx(0);
    setCaughtCount(0);
    setCaughtColors([]);
    setFlyingTiles([]);
    caughtRef.current = 0;
    setHearts(3);
    heartsRef.current = 3;
    setScore(0);
    setWordsSolved(0);
    setLetters([]);
    setFeedback(null);
    wordStartRef.current = Date.now();
    setPhase("playing");
    if (listeningMode) {
      playPronunciation(words[0].word, lang, 0.9);
    }
  };

  useEffect(() => {
    if (phase === "playing" && listeningMode) {
      playPronunciation(targetWord, lang, 0.9);
    }
  }, [phase, listeningMode, targetWord, lang]);

  useEffect(() => {
    if (phase !== "playing") return;
    const onDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
        keysRef.current.left = true;
      } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
        keysRef.current.right = true;
      }
    };
    const onUp = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
        keysRef.current.left = false;
      } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
        keysRef.current.right = false;
      }
    };
    window.addEventListener("keydown", onDown);
    window.addEventListener("keyup", onUp);
    return () => {
      window.removeEventListener("keydown", onDown);
      window.removeEventListener("keyup", onUp);
    };
  }, [phase]);

  useEffect(() => {
    if (phase !== "playing") return;

    let raf = 0;
    let last = performance.now();
    let spawnAcc = 0;

    const spawnLetter = () => {
      const expected = targetWord[caughtRef.current] ?? targetWord[0];
      const roll = Math.random();
      let char = expected;
      let isTrap = false;

      if (roll < 0.48) {
        char = expected;
      } else if (roll < 0.72) {
        char =
          targetWord[Math.floor(Math.random() * targetWord.length)] || expected;
      } else {
        isTrap = true;
        const pool = DECOYS.split("").filter((c) => c !== expected);
        char = pool[Math.floor(Math.random() * pool.length)] || "X";
      }

      const id = nextIdRef.current++;
      const item: FallingLetter = {
        id,
        char,
        x: 10 + Math.random() * 80,
        y: -6,
        speed: 24 + Math.random() * 14,
        isTrap,
        colorIdx: id % TILE_COLORS.length,
      };
      setLetters((prev) => [...prev, item]);
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      if (keysRef.current.left) {
        setBasketX((bx) => Math.max(10, bx - 68 * dt));
      }
      if (keysRef.current.right) {
        setBasketX((bx) => Math.min(90, bx + 68 * dt));
      }

      spawnAcc += dt;
      if (spawnAcc >= 0.9) {
        spawnAcc = 0;
        spawnLetter();
      }

      setLetters((prev) => {
        const next: FallingLetter[] = [];
        for (const l of prev) {
          const ny = l.y + l.speed * dt;
          const inBasketY = ny >= 80 && ny <= 93;
          const inBasketX = Math.abs(l.x - basketRef.current) <= 11;

          if (inBasketY && inBasketX) {
            const expected = targetWord[caughtRef.current];
            if (!l.isTrap && l.char === expected) {
              const slotIdx = caughtRef.current;
              const nextCaught = slotIdx + 1;
              caughtRef.current = nextCaught;
              setScore((s) => s + 20);

              const arenaRect = arenaRef.current?.getBoundingClientRect();
              const slotRect = slotRefs.current[slotIdx]?.getBoundingClientRect();
              const flyId = nextIdRef.current++;

              if (arenaRect && slotRect) {
                const fromX = arenaRect.left + (l.x / 100) * arenaRect.width - 20;
                const fromY = arenaRect.top + (l.y / 100) * arenaRect.height - 22;
                const toX = slotRect.left;
                const toY = slotRect.top;
                setFlyingTiles((ft) => [
                  ...ft,
                  {
                    id: flyId,
                    char: l.char,
                    colorIdx: l.colorIdx,
                    fromX,
                    fromY,
                    toX,
                    toY,
                  },
                ]);
                window.setTimeout(() => {
                  setFlyingTiles((ft) => ft.filter((t) => t.id !== flyId));
                  setCaughtColors((prevColors) => {
                    const copy = [...prevColors];
                    copy[slotIdx] = l.colorIdx;
                    return copy;
                  });
                  setCaughtCount((c) => Math.max(c, nextCaught));
                }, 380);
              } else {
                setCaughtColors((prevColors) => {
                  const copy = [...prevColors];
                  copy[slotIdx] = l.colorIdx;
                  return copy;
                });
                setCaughtCount(nextCaught);
              }

              if (nextCaught >= targetWord.length) {
                const elapsed = (Date.now() - wordStartRef.current) / 1000;
                const bonus = elapsed <= 12 ? 50 : 0;
                if (bonus > 0) {
                  setScore((s) => s + bonus);
                  showToast(`Completed · +${bonus} speed bonus`, "bonus");
                } else {
                  showToast("Word completed", "good");
                }
                playChime("win");
                playPronunciation(targetWord, lang, 0.92);
                setWordsSolved((w) => w + 1);
                window.setTimeout(() => {
                  setCaughtCount(0);
                  setCaughtColors([]);
                  setFlyingTiles([]);
                  caughtRef.current = 0;
                  setLetters([]);
                  wordStartRef.current = Date.now();
                  setWordIdx((idx) => (idx + 1) % words.length);
                }, 780);
              } else {
                playChime("good");
                showToast(`Caught "${l.char}"`, "good");
              }
            } else {
              playChime("bad");
              const remaining = heartsRef.current - 1;
              heartsRef.current = remaining;
              setHearts(remaining);
              showToast(
                l.isTrap ? `Trap letter "${l.char}"` : `Wrong order "${l.char}"`,
                "bad",
              );
              if (remaining <= 0) {
                setPhase("gameover");
              }
            }
            continue;
          }

          if (ny < 103) {
            next.push({ ...l, y: ny });
          }
        }
        return next;
      });

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [phase, targetWord, lang, words.length, showToast]);

  const syncedRoundRef = useRef(false);
  useEffect(() => {
    if (phase === "playing") {
      syncedRoundRef.current = false;
      return;
    }
    if (phase === "gameover" && score > 0 && !syncedRoundRef.current) {
      syncedRoundRef.current = true;
      void apiSaveGameScore({
        game_key: "letter_catch",
        lang_index: lang,
        score,
        words_solved: wordsSolved,
      })
        .then((res) => {
          if (res?.xp_awarded) {
            showToast(`+${res.xp_awarded} XP saved to account`, "bonus");
          }
        })
        .catch(() => {});
    }
  }, [phase, score, wordsSolved, lang, showToast]);

  const movePointer = (clientX: number) => {
    if (phase !== "playing" || !arenaRef.current) return;
    const rect = arenaRef.current.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setBasketX(Math.max(10, Math.min(90, pct)));
  };

  return (
    <div className="flex w-full flex-col gap-3 sm:gap-4 py-1 h-[calc(100dvh-168px)] sm:h-[calc(100dvh-105px)]">
      {/* Clean single-row top bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#7c3aed] text-white border-b-[3px] border-[#5b21b6]">
            <Gamepad2 size={17} />
          </span>
          <div className="flex items-baseline gap-2">
            <h2 className="text-sm sm:text-base font-extrabold text-[var(--foreground)] leading-none">
              Letter Catch
            </h2>
            <span className="text-xs font-bold text-[var(--muted-foreground)]">
              · {names[lang]}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex h-9 items-center divide-x divide-[var(--border)] rounded-xl border-[1.5px] border-b-[3px] border-[var(--border)] bg-[var(--card)]">
            <div
              className="inline-flex items-center gap-1 px-2.5"
              aria-label={`${hearts} hearts left`}
            >
              {[0, 1, 2].map((i) => (
                <Heart
                  key={i}
                  size={14}
                  className={
                    i < hearts
                      ? "fill-rose-500 text-rose-500"
                      : "text-[var(--border)]"
                  }
                />
              ))}
            </div>

            <span className="inline-flex items-center gap-1 px-2.5 text-xs font-extrabold text-[var(--foreground)]">
              <Trophy size={13} className="text-amber-500" />
              {score}
            </span>

            <span className="inline-flex items-center gap-1 px-2.5 text-xs font-extrabold text-[var(--foreground)]">
              <Zap size={13} className="text-[#4f46e5]" />
              {wordsSolved}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setListeningMode((m) => !m)}
            className={
              "inline-flex h-9 items-center gap-1.5 rounded-xl border-[1.5px] border-b-[3px] px-3 text-xs font-extrabold transition-colors active:translate-y-0.5 " +
              (listeningMode
                ? "border-[#3730a3] bg-[#4f46e5] text-white"
                : "border-[var(--border)] bg-[var(--card)] text-[var(--foreground)]")
            }
          >
            {listeningMode ? <Ear size={14} /> : <Eye size={14} />}
            <span>{listeningMode ? "Listening" : "Meaning"}</span>
          </button>
        </div>
      </div>

      {/* Prompt & Colorful Target Word Slots side by side */}
      <div className="flex w-full flex-wrap items-center justify-center gap-3 py-1">
        {listeningMode ? (
          <button
            type="button"
            onClick={() => playPronunciation(targetWord, lang, 0.9)}
            className="inline-flex h-11 items-center gap-2 rounded-xl border-[1.5px] border-b-[3px] border-[#3730a3] bg-[#4f46e5] px-4 text-sm font-extrabold text-white active:translate-y-0.5"
          >
            <Volume2 size={16} />
            Listen
          </button>
        ) : (
          <div className="inline-flex h-11 items-center gap-2 rounded-xl border-[1.5px] border-b-[3px] border-[var(--border)] bg-[var(--card)] px-3.5">
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#4f46e5]/12 text-[#4f46e5] dark:text-indigo-300">
              <PromptIcon size={14} />
            </span>
            <span
              dir={nativeLang === 1 ? "rtl" : "ltr"}
              className="text-sm sm:text-base font-extrabold text-[var(--foreground)]"
            >
              {current.meaning}
            </span>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-center gap-2">
          {targetWord.split("").map((ch, idx) => {
            const revealed = idx < caughtCount;
            const isNext = idx === caughtCount && phase === "playing";
            const colorIdx = caughtColors[idx] ?? idx;
            const palette = TILE_COLORS[colorIdx % TILE_COLORS.length];
            return (
              <motion.span
                key={`${wordIdx}-${idx}-${revealed}`}
                ref={(el) => {
                  slotRefs.current[idx] = el;
                }}
                initial={revealed ? { scale: 1.18 } : false}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 420, damping: 20 }}
                style={
                  revealed
                    ? {
                        backgroundColor: palette.bg,
                        borderColor: palette.border,
                        color: palette.text,
                      }
                    : isNext
                      ? {
                          borderColor: palette.bg,
                        }
                      : undefined
                }
                className={
                  "flex h-11 w-10 items-center justify-center rounded-xl border-[1.5px] border-b-[3px] text-lg font-black transition-colors " +
                  (revealed
                    ? "shadow-sm"
                    : isNext
                      ? "bg-[var(--card)] text-transparent"
                      : "border-[var(--border)] bg-[var(--card)] text-transparent")
                }
              >
                {revealed ? ch : "_"}
              </motion.span>
            );
          })}
        </div>
      </div>

      {/* Flying Caught Letter Tiles */}
      {flyingTiles.map((ft) => {
        const palette = TILE_COLORS[ft.colorIdx % TILE_COLORS.length];
        return (
          <motion.div
            key={ft.id}
            initial={{
              left: ft.fromX,
              top: ft.fromY,
              scale: 1.18,
              opacity: 1,
            }}
            animate={{
              left: ft.toX,
              top: ft.toY,
              scale: 1,
              opacity: 1,
            }}
            transition={{
              duration: 0.38,
              ease: [0.22, 1, 0.36, 1],
            }}
            style={{
              backgroundColor: palette.bg,
              borderColor: palette.border,
              color: palette.text,
            }}
            className="pointer-events-none fixed z-50 flex h-11 w-10 items-center justify-center rounded-xl border-[1.5px] border-b-[3px] text-lg font-black shadow-lg"
          >
            {ft.char}
          </motion.div>
        );
      })}

      {/* Open Playfield */}
      <div
        ref={arenaRef}
        onPointerMove={(e) => movePointer(e.clientX)}
        onTouchMove={(e) => {
          if (e.touches[0]) movePointer(e.touches[0].clientX);
        }}
        className="relative flex-1 min-h-[300px] w-full overflow-hidden border-t border-b-2 border-[var(--border)] select-none touch-none"
      >
        {/* Clean 2D Feedback Toast */}
        <div className="pointer-events-none absolute top-3 inset-x-0 z-30 flex justify-center px-4">
          <AnimatePresence>
            {feedback && (
              <motion.div
                initial={{ opacity: 0, y: -8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16 }}
                className="inline-flex items-center gap-2 rounded-xl border-[1.5px] border-b-[3px] border-[var(--border)] bg-[var(--card)] px-3.5 py-2 text-xs font-extrabold text-[var(--foreground)] shadow-sm"
              >
                {feedback.tone === "bonus" ? (
                  <Zap size={14} className="text-amber-500" />
                ) : feedback.tone === "good" ? (
                  <CheckCircle2 size={14} className="text-[#10b981]" />
                ) : (
                  <AlertCircle size={14} className="text-rose-500" />
                )}
                <span>{feedback.text}</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Falling Letters */}
        {phase === "playing" &&
          letters.map((l) => {
            const palette = TILE_COLORS[l.colorIdx % TILE_COLORS.length];
            return (
              <div
                key={l.id}
                style={{
                  left: `${l.x}%`,
                  top: `${l.y}%`,
                  transform: "translate(-50%, -50%)",
                  backgroundColor: palette.bg,
                  borderColor: palette.border,
                  color: palette.text,
                }}
                className="pointer-events-none absolute flex h-11 w-11 items-center justify-center rounded-xl border-[1.5px] border-b-[3px] text-lg font-black shadow-sm"
              >
                {l.char}
              </div>
            );
          })}

        {/* Basket */}
        {phase === "playing" && (
          <div
            style={{
              left: `${basketX}%`,
              transform: "translateX(-50%)",
            }}
            className="pointer-events-none absolute bottom-4 flex h-10 w-24 items-center justify-center rounded-2xl border-[1.5px] border-b-[4px] border-[#3730a3] bg-[#4f46e5] text-xs font-extrabold text-white shadow-md"
          >
            CATCH
          </div>
        )}

        {/* Ready / Gameover Overlay */}
        {phase !== "playing" && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[var(--background)]/88 p-6 text-center backdrop-blur-sm">
            <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#4f46e5] text-white border-b-[4px] border-[#3730a3]">
              {phase === "gameover" ? (
                <Trophy size={26} />
              ) : (
                <Gamepad2 size={26} />
              )}
            </div>
            <h3 className="text-xl font-extrabold text-[var(--foreground)]">
              {phase === "gameover" ? "Game Over!" : "Ready to Play?"}
            </h3>
            <p className="mt-1.5 max-w-sm text-sm text-[var(--muted-foreground)]">
              {phase === "gameover"
                ? `You scored ${score} points across ${wordsSolved} completed words.`
                : "Move with your mouse, arrow keys, or touch drag to catch the letters in the right order. Avoid trap letters!"}
            </p>
            <button
              type="button"
              onClick={startGame}
              className="mt-5 inline-flex items-center gap-2 rounded-2xl border-[1.5px] border-b-[4px] border-[#3730a3] bg-[#4f46e5] px-6 py-3 text-sm font-extrabold text-white transition-transform active:translate-y-0.5"
            >
              {phase === "gameover" ? (
                <>
                  <RotateCcw size={16} />
                  Play Again
                </>
              ) : (
                <>
                  <Play size={16} fill="currentColor" />
                  Start Game
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
