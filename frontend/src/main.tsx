import { lazy, Suspense, useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  createBrowserRouter,
  RouterProvider,
  Link,
  useNavigate,
  useLocation,
  Routes,
  Route,
  useParams,
  Navigate,
} from "react-router-dom";
import {
  MotionConfig,
  AnimatePresence,
  motion,
  useReducedMotion,
} from "framer-motion";
import {
  ArrowRight,
  Menu,
  X,
  Mic,
  Play,
  Square,
  Languages,
  ChartNoAxesCombined,
  MessageCircle,
  Check,
  Star,
  LayoutGrid,
  BookOpen,
  Brain,
  User,
  Flame,
  Gamepad2,
  Volume2,
  ChevronDown,
  Lightbulb,
  Plus,
  Moon,
  Sun,
  Coffee,
  Plane,
  Briefcase,
  ShoppingBag,
  Shuffle,
  Trophy,
  Utensils,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { MobileBottomNav } from "@/components/ui/mobile-bottom-nav";
const AITutor = lazy(() =>
  import("@/components/tutor/AITutor").then((m) => ({ default: m.AITutor })),
);
const QuizExperience = lazy(() =>
  import("@/components/quiz/QuizSession").then((m) => ({
    default: m.QuizExperience,
  })),
);
const LessonSession = lazy(() =>
  import("@/components/lessons/LessonSession").then((m) => ({
    default: m.LessonSession,
  })),
);
import {
  routes as r,
  backend,
  apiFetchMe,
  apiLogin,
  apiLogout,
  apiRecordActivity,
  apiRegister,
  apiSaveLessonProgress,
  apiUpdateProfile,
  getApiBase,
  getAuthToken,
  getStoredTunnelUrl,
  setStoredTunnelUrl,
  type BackendUser,
} from "./config/laravelRoutes";
import {
  countries,
  names,
  locales,
  levels,
  topics,
  nativeLanguages,
  dialogue,
} from "./data";
import "@fontsource-variable/plus-jakarta-sans";

import "./index.css";
import {
  playPronunciation,
  stopPronunciation,
  useAudioStatus,
} from "@/lib/pronunciation";
const Choice = lazy(() =>
  import("@/components/ui/Choice").then((m) => ({ default: m.Choice })),
);
const SoundDemo = lazy(() =>
  import("./components/SoundDemo").then((m) => ({ default: m.SoundDemo })),
);
const PhoneMockupBasic = lazy(() => import("@/components/phone-mockups-1"));
const PhysicsTags = lazy(() =>
  import("@/components/reacthive/physics-tags/physics-tags").then((m) => ({
    default: m.PhysicsTags,
  })),
);
const LanyardTeam = lazy(() =>
  import("@/components/landing/LanyardTeam").then((m) => ({
    default: m.LanyardTeam,
  })),
);
const LetterCatchGame = lazy(() =>
  import("@/components/games/LetterCatchGame").then((m) => ({
    default: m.LetterCatchGame,
  })),
);
const LeaderboardPage = lazy(() =>
  import("@/components/leaderboard/LeaderboardPage").then((m) => ({
    default: m.LeaderboardPage,
  })),
);

function useSaved<T>(key: string, initial: T): [T, (value: T) => void] {
  const [state, set] = useState<T>(
    () => JSON.parse(localStorage.getItem(key) ?? "null") ?? initial,
  );
  return [
    state,
    (value) => {
      localStorage.setItem(key, JSON.stringify(value));
      set(value);
    },
  ];
}
function Flag({ i }: { i: number }) {
  return <span className={"flag fi fis fi-" + countries[i]} />;
}
function Logo() {
  return (
    <Link className="logo" to="/">
      <img src="/logo.svg" alt="EasyTalk" />{" "}
    </Link>
  );
}
const features = [
  [
    "Guided Speaking",
    Mic,
    "Practice at your level with natural prompts and suggested replies.",
    r.chat,
  ],
  [
    "Natural Phrasing",
    Lightbulb,
    "Compare your wording and try a smoother way to say it.",
    r.chat,
  ],
  [
    "Everyday Scenarios",
    MessageCircle,
    "Rehearse real situations from cafés and travel to job interviews.",
    r.lessons,
  ],
  [
    "Quick Translations",
    Languages,
    "Check the meaning of any prompt whenever you need a hand.",
    r.chat,
  ],
  [
    "Short Quizzes",
    Brain,
    "Reinforce new vocabulary with quick, focused check-ins.",
    r.quizzes,
  ],
  [
    "Weekly Progress",
    ChartNoAxesCombined,
    "Follow your speaking streaks and review your quiz scores.",
    r.dashboard,
  ],
] as const;
const howSteps = [
  [
    "Choose your language and level",
    "Choose English, Spanish, French, German or Turkish and set your pace.",
    r.register,
  ],
  [
    "Practice a real-life dialogue",
    "Listen, reply out loud or by text, and get gentle phrasing suggestions.",
    r.chat,
  ],
  [
    "Check your skills with a quiz",
    "Lock in what you learned with short vocabulary and comprehension checks.",
    r.quizzes,
  ],
] as const;
function Landing({
  dark,
  onToggleDark,
}: {
  dark: boolean;
  onToggleDark: () => void;
}) {
  const reduceMotion = useReducedMotion();
  const [lang, choose] = useState(0);
  const [showDemo, setShowDemo] = useState(false);
  const [menu, setMenu] = useState(false),
    [step, next] = useState(0);
  const audio = useAudioStatus();
  const playing =
    audio.source === "dialogue" &&
    (audio.phase === "playing" || audio.phase === "loading");
  const { script } = dialogue(lang, 0);
  const demo =
    lang < 6
      ? [
          "Hi! How’s your day going?",
          "It’s going great, thanks!",
          "What did you do today?",
          "I met a friend for lunch.",
          "What did you eat?",
          "We had pizza.",
        ]
      : script;
  function toggle() {
    if (playing) {
      stopPronunciation();
      return;
    }

    playPronunciation(demo[step], lang, 0.92, undefined, "dialogue");
  }
  return (
    <>
      <header className="siteHeader">
        <div className="wrap flex items-center justify-between">
          <Logo />
          <nav className={menu ? "open" : ""} onClick={() => setMenu(false)}>
            <a href="#practice">Try a lesson</a>
            <a href="#features">Features</a>
            <a href="#how">How it works</a>
            <a href="#languages">Languages</a>
            <Link className="mobile" to={r.login}>
              Log in
            </Link>
          </nav>
          <div className="row">
            <button
              type="button"
              className="themeToggleBtn"
              onClick={onToggleDark}
              aria-label="Toggle theme"
              title={dark ? "Switch to light mode" : "Switch to dark mode"}
            >
              {dark ? <Sun size={17} /> : <Moon size={17} />}
            </button>
            <Link className="login" to={r.login}>
              Log in
            </Link>
            <Link className="btn" to={r.register}>
              Get started <ArrowRight />
            </Link>
            <button
              className="mobile"
              aria-label="Toggle menu"
              onClick={() => setMenu(!menu)}
            >
              {menu ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
      <section className="hero">
        <div className="wrap intro">
          <motion.div
            className="copy"
            initial={reduceMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            <motion.div
              className="tag"
              initial={reduceMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.05 }}
            >
              <span className="tagDot" /> 5 languages · 10 regional options
            </motion.div>
            <motion.h1
              initial={reduceMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.12 }}
            >
              Speak a new language
              <br />
              with <em>real confidence</em>
            </motion.h1>
            <motion.div
              className="actions row"
              initial={reduceMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.24 }}
            >
              <Link className="btn" to={r.register}>
                Start learning for free <ArrowRight />
              </Link>
              <Button className="secondaryBtn" onClick={toggle}>
                {playing ? <Square /> : <Play fill="currentColor" />}
                {playing ? "Stop sample" : "Listen to a sample"}
              </Button>
            </motion.div>
            <motion.div
              className="proof row"
              initial={reduceMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.3 }}
            >
              <div className="faces">
                {[0, 1, 4, 3, 2].map((i) => (
                  <img key={i} src={"/face-" + i + ".webp"} alt="" />
                ))}
              </div>
              <div>
                <div className="flex">
                  {Array.from({ length: 5 }, (_, i) => (
                    <Star key={i} fill="#F2C94C" color="#F2C94C" size={17} />
                  ))}
                </div>{" "}
                Trusted by everyday language learners
              </div>
            </motion.div>
          </motion.div>
          <motion.div
            className="heroVisual"
            initial={reduceMotion ? false : { opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{
              duration: 0.65,
              delay: 0.16,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <motion.img
              className="heroArtwork"
              fetchPriority="high"
              src="/hero-hand.webp"
              alt="Hand holding smartphone running EasyTalk AI Tutor"
              animate={reduceMotion ? undefined : { y: [0, -6, 0] }}
              transition={
                reduceMotion
                  ? undefined
                  : { duration: 6, repeat: Infinity, ease: "easeInOut" }
              }
            />
            <div className="voiceBar">
              <div className="voiceBarTop">
                <div
                  className="voiceLangs"
                  role="group"
                  aria-label="Demo language"
                >
                  {[lang < 6 ? lang : 0, 6, 7, 8, 9].map((n) => (
                    <button
                      key={n}
                      type="button"
                      aria-label={names[n]}
                      title={names[n]}
                      aria-pressed={lang === n}
                      className={"voiceLangBtn" + (lang === n ? " active" : "")}
                      onClick={() => {
                        stopPronunciation();
                        choose(n);
                        next(0);
                      }}
                    >
                      <Flag i={n} />
                    </button>
                  ))}
                </div>
                <span className="live">
                  <i /> Voice sample
                </span>
              </div>
              <div className="voiceExchange">
                <button
                  type="button"
                  className="voicePrompt"
                  onClick={toggle}
                  aria-label={playing ? "Stop sample" : "Play tutor line"}
                >
                  <Volume2 size={17} />
                  <span>{demo[step]}</span>
                </button>
                <motion.button
                  key={step}
                  type="button"
                  initial={{ y: 4, opacity: 0.7 }}
                  animate={{ y: 0, opacity: 1 }}
                  className="voiceReply"
                  onClick={() =>
                    playPronunciation(
                      demo[step + 1],
                      lang,
                      0.92,
                      undefined,
                      "dialogue",
                    )
                  }
                >
                  {demo[step + 1]}
                </motion.button>
              </div>
              <div className={"voiceControls " + (playing ? "active" : "")}>
                <div className="voiceBars" aria-hidden="true">
                  {[8, 16, 12, 22, 14, 26, 18, 10, 20, 12].map((h, j) => (
                    <i
                      key={j}
                      style={{ height: h, animationDelay: -j * 0.12 + "s" }}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  className="voiceNextBtn"
                  aria-label="Next conversation"
                  onClick={() => {
                    const n = (step + 2) % 6;
                    next(n);

                    playPronunciation(
                      demo[n],
                      lang,
                      0.92,
                      undefined,
                      "dialogue",
                    );
                  }}
                >
                  <Mic size={16} />
                  Next line
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
      <motion.section
        id="languages"
        className="wrap"
        initial={reduceMotion ? false : { opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      >
        <h2>Pick a language to start</h2>
        <p className="sectionLead">
          Choose your accent or jump straight into your first conversation.
        </p>
        <div className="flags">
          {[0, 1, 6, 7, 8, 9, 2, 3, 4, 5].map((i, idx) => (
            <motion.div
              key={i}
              initial={reduceMotion ? false : { opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{
                duration: 0.38,
                delay: reduceMotion ? 0 : idx * 0.04,
              }}
            >
              <Link to={r.register}>
                <Flag i={i} />
                {names[i]}
              </Link>
            </motion.div>
          ))}
        </div>
        <motion.div
          id="practice"
          onViewportEnter={() => setShowDemo(true)}
          viewport={{ once: true, margin: "120px" }}
        >
          {showDemo && (
            <Suspense
              fallback={
                <div role="status" className="routeLoading">
                  Loading practice…
                </div>
              }
            >
              <SoundDemo
                dark={dark}
                key={lang}
                lang={lang}
                onChange={(n) => {
                  stopPronunciation();
                  choose(n);
                  next(0);
                }}
              />
            </Suspense>
          )}
        </motion.div>
      </motion.section>
      <motion.section
        id="mobile-preview"
        className="section"
        initial={reduceMotion ? false : { opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="wrap">
          <h2>Designed for daily practice on the go</h2>
          <p className="sectionLead">
            Switch seamlessly between guided lessons and live AI voice conversations.
          </p>
        </div>
        <Suspense
          fallback={
            <div role="status" className="routeLoading">
              Loading mobile preview…
            </div>
          }
        >
          <PhoneMockupBasic />
        </Suspense>
      </motion.section>
      <motion.section
        id="features"
        className="soft"
        initial={reduceMotion ? false : { opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="wrap">
          <h2>Everything you need to speak confidently</h2>
          <p className="sectionLead">
            Simple tools designed around real conversations, not memorization
            drills.
          </p>
          <div className="gridCards">
            {features.map(([label, Icon, description, to], idx) => (
              <motion.div
                key={label}
                initial={reduceMotion ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.42,
                  delay: reduceMotion ? 0 : idx * 0.07,
                }}
              >
                <Link to={to} className="card">
                  <span className="cardIcon">
                    <Icon size={20} />
                  </span>
                  <h3>{label}</h3>
                  <p>{description}</p>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.section>
      <motion.section
        className="wrap section"
        id="how"
        initial={reduceMotion ? false : { opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      >
        <h2>How it works</h2>
        <p className="sectionLead">
          Go from your first greeting to comfortable everyday chats in three
          steps.
        </p>
        <div className="gridCards">
          {howSteps.map(([title, desc, to], i) => (
            <motion.div
              key={title}
              initial={reduceMotion ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{
                duration: 0.42,
                delay: reduceMotion ? 0 : i * 0.08,
              }}
            >
              <Link className="card howCard" to={to}>
                <em>0{i + 1}</em>
                <h3>{title}</h3>
                <p>{desc}</p>
              </Link>
            </motion.div>
          ))}
        </div>
      </motion.section>
      <section className="wrap section" aria-label="Interactive topics">
        <Suspense
          fallback={
            <div role="status" className="routeLoading">
              Loading topics…
            </div>
          }
        >
          <PhysicsTags
            className="h-[380px] sm:h-[430px] rounded-3xl border-[1.5px] border-b-[5px] border-[var(--border)] bg-[var(--card)]"
            gravity={0.95}
            bounce={0.4}
            tags={[
              "Hola!",
              "Bonjour!",
              "Hallo!",
              "Merhaba!",
              "Hello!",
              "Ordering Coffee",
              "At the Airport",
              "Daily Chat",
              "Job Interview",
              "Shopping",
              "Pronunciation",
              "AI Voice Tutor",
              "Short Quizzes",
            ]}
            tagClassName="rounded-full px-5 py-2.5 text-sm sm:text-base font-bold border shadow-sm"
            tagClassNames={[
              "bg-indigo-600 text-white border-indigo-700",
              "bg-sky-500 text-white border-sky-600",
              "bg-emerald-500 text-white border-emerald-600",
              "bg-rose-500 text-white border-rose-600",
              "bg-violet-600 text-white border-violet-700",
              "bg-[var(--background)] text-[var(--foreground)] border-[var(--border)]",
              "bg-amber-500 text-white border-amber-600",
              "bg-[var(--background)] text-[var(--foreground)] border-[var(--border)]",
              "bg-indigo-500 text-white border-indigo-600",
              "bg-pink-500 text-white border-pink-600",
              "bg-[var(--background)] text-[var(--foreground)] border-[var(--border)]",
              "bg-teal-500 text-white border-teal-600",
              "bg-[var(--background)] text-[var(--foreground)] border-[var(--border)]",
            ]}
          >
            <div className="pointer-events-none flex h-full flex-col items-center justify-center px-6 text-center">
              <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[var(--foreground)]">
                <span data-solid className="inline-block px-1">
                  Real
                </span>{" "}
                <span data-solid className="inline-block px-1 text-[#4f46e5]">
                  conversations
                </span>{" "}
                <span data-solid className="inline-block px-1">
                  every day
                </span>
              </h2>
              <p
                data-solid
                className="mt-3 max-w-md text-sm sm:text-base text-[var(--muted-foreground)]"
              >
                Grab and toss any topic — practice what matters to you.
              </p>
            </div>
          </PhysicsTags>
        </Suspense>
      </section>
      <motion.section
        id="team"
        className="wrap section"
        initial={reduceMotion ? false : { opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      >
        <h2>Meet the team</h2>
        <p className="sectionLead">
          Drag a badge to swing it, or click to flip and view details.
        </p>
        <Suspense
          fallback={
            <div role="status" className="routeLoading">
              Loading team…
            </div>
          }
        >
          <LanyardTeam />
        </Suspense>
      </motion.section>
      <footer className="siteFooter">
        <div className="wrap footerInner">
          <Logo />
          <div className="footerLinks">
            <a href="#features">Features</a>
            <a href="#how">How it works</a>
            <a href="#languages">Languages</a>
            <Link to={r.login}>Log in</Link>
            <Link to={r.register}>Get started</Link>
          </div>
          <span className="footerCopy">
            © {new Date().getFullYear()} EasyTalk
          </span>
        </div>
      </footer>
    </>
  );
}
const nav = [
  ["Dashboard", LayoutGrid, r.dashboard],
  ["Lessons", BookOpen, r.lessons],
  ["AI Tutor", MessageCircle, r.chat],
  ["Quizzes", Brain, r.quizzes],
  ["Profile", User, r.profile],
] as const;
const goals = [
  "Everyday conversations",
  "Travel",
  "Career",
  "Exam preparation",
];
function App() {
  const [lang, choose] = useSaved("language", 1),
    [nativeLang, setNativeLang] = useSaved("nativeLanguage", 1),
    [dark, setDark] = useSaved(
      "themeDark",
      localStorage.getItem("tutorTheme") === "dark",
    ),
    [courses, setCourses] = useSaved<number[]>("courses", [1, 6]),
    [courseMenu, setCourseMenu] = useState(false),
    [addingCourse, setAddingCourse] = useState(false),
    [level, setLevel] = useSaved("level", levels[0]),
    [goal, setGoal] = useSaved("goal", "Everyday conversations"),
    [name, setName] = useSaved("learner", "Learner");
  const [avatarUrl, setAvatarUrl] = useSaved(
    "profileAvatar",
    "https://api.dicebear.com/11.x/notionists/svg?seed=EasyTalk&backgroundColor=c7d2fe",
  );
  const [authUser, setAuthUser] = useState<BackendUser | null>(() => {
    try {
      return JSON.parse(localStorage.getItem("easytalk_user") || "null");
    } catch {
      return null;
    }
  });
  const [tunnelInput, setTunnelInput] = useState(() => getStoredTunnelUrl());
  const hydratingRef = useRef(false);

  useEffect(() => {
    if (!getAuthToken() || !getApiBase()) return;
    hydratingRef.current = true;
    apiFetchMe()
      .then((u) => {
        setAuthUser(u);
        setName(u.name);
        if (u.avatar_url) setAvatarUrl(u.avatar_url);
        choose(u.learning_lang);
        setNativeLang(u.native_lang);
        if (Array.isArray(u.courses) && u.courses.length > 0) {
          setCourses(u.courses);
        }
        if (u.proficiency_level) setLevel(u.proficiency_level);
        if (u.learning_goal) setGoal(u.learning_goal);
      })
      .catch(() => {})
      .finally(() => {
        window.setTimeout(() => {
          hydratingRef.current = false;
        }, 120);
      });
  }, []);

  useEffect(() => {
    if (!getAuthToken() || !getApiBase() || hydratingRef.current) return;
    const timer = window.setTimeout(() => {
      apiUpdateProfile({
        name,
        avatar_url: avatarUrl,
        learning_lang: lang,
        native_lang: nativeLang,
        courses,
        proficiency_level: level,
        learning_goal: goal,
      })
        .then((u) => {
          if (u) setAuthUser(u);
        })
        .catch(() => {});
    }, 550);
    return () => window.clearTimeout(timer);
  }, [name, avatarUrl, lang, nativeLang, courses, level, goal]);
  const avatarPresets = [
    "https://api.dicebear.com/11.x/notionists/svg?seed=EasyTalk&backgroundColor=c7d2fe",
    "https://api.dicebear.com/11.x/notionists/svg?seed=Ase&hairVariant=hat&hairProbability=100&backgroundColor=ffb703",
    "https://api.dicebear.com/11.x/notionists/svg?seed=Learner2&backgroundColor=bae6fd",
    "https://api.dicebear.com/11.x/notionists/svg?seed=Polyglot&backgroundColor=bbf7d0",
    "https://api.dicebear.com/11.x/notionists/svg?seed=Speaker&backgroundColor=fbcfe8",
    "https://api.dicebear.com/11.x/notionists/svg?seed=Fluent&backgroundColor=ddd6fe",
  ];
  const { pathname } = useLocation(),
    go = useNavigate();
  const [pendingLanguage, selectLanguage] = useState<number | null>(null);
  const [pendingNative, setPendingNative] = useState<number>(nativeLang);
  const [onboardStep, setOnboardStep] = useState<1 | 2>(1);
  const [registering, setRegistering] = useSaved("onboardingPending", false);
  const [notice, set] = useState("");
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("tutorTheme", dark ? "dark" : "light");
  }, [dark]);
  useEffect(() => {
    if (!localStorage.getItem("demoSeeded_v1")) {
      localStorage.setItem("demoSeeded_v1", "1");
      if (!localStorage.getItem("progress" + lang)) {
        localStorage.setItem(
          "progress" + lang,
          JSON.stringify([100, 67, 33, 0, 0, 0]),
        );
      }
      if (!localStorage.getItem("score" + lang)) {
        localStorage.setItem("score" + lang, "3 / 3");
      }
      [360, 540, 720, 420].forEach((secs, idx) => {
        const key = "time" + lang + day(idx - 3);
        if (!localStorage.getItem(key)) localStorage.setItem(key, String(secs));
      });
    }
  }, [lang]);
  useEffect(() => {
    if (pathname === r.dashboard && registering) setRegistering(false);
    setCourseMenu(false);
    setAddingCourse(false);
    window.scrollTo(0, 0);
    set("");
    return stopPronunciation;
  }, [pathname, lang]);
  let topStreak = 0;
  while (Number(localStorage.getItem("time" + lang + day(-topStreak))))
    topStreak++;
  const nativeInfo = nativeLanguages[nativeLang] ?? nativeLanguages[0];
  useEffect(() => {
    if (!courseMenu) return;
    const close = (event: PointerEvent) => {
      if (
        !(event.target as Element).closest(".courseDropdownWrap,.choiceLayer")
      )
        setCourseMenu(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (
        event.key === "Escape" &&
        !event.defaultPrevented &&
        !document.querySelector(".choiceLayer")
      )
        setCourseMenu(false);
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", escape);
    };
  }, [courseMenu]);
  const picker = (
    <div className="langBar">
      <div className="courseDropdownWrap">
        <button
          type="button"
          className="courseTrigger"
          aria-label={`Courses, learning ${names[lang]}`}
          aria-expanded={courseMenu}
          onClick={() => {
            setCourseMenu(!courseMenu);
            setAddingCourse(false);
          }}
        >
          <Flag i={lang} />
          <span className="courseCount">{courses.length}</span>
          <span className="courseFromTag">{nativeInfo.nativeName}</span>
          <ChevronDown size={14} />
        </button>
        <div className="streakPill" title="Daily streak">
          <Flame
            size={16}
            fill={topStreak > 0 ? "#F59E0B" : "none"}
            color={topStreak > 0 ? "#D97706" : "#64748b"}
          />
          <span>{topStreak}</span>
        </div>
        <button
          type="button"
          className="themeToggleBtn"
          onClick={() => setDark(!dark)}
          aria-label="Toggle theme"
          title={dark ? "Switch to light mode" : "Switch to dark mode"}
        >
          {dark ? <Sun size={16} /> : <Moon size={16} />}
        </button>
        <AnimatePresence>
          {courseMenu && (
            <motion.div
              initial={{ opacity: 0, y: -6, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.97 }}
              transition={{ duration: 0.16, ease: "easeOut" }}
              className="courseMenu"
              role="dialog"
              aria-label="Courses"
            >
              <div className="courseFromSection">
                <div className="courseMenuHead">FROM (I SPEAK)</div>
                <div className="courseFromRow">
                  <span className={"flag fi fis fi-" + nativeInfo.flag} />
                  <Suspense fallback={<span>{nativeInfo.nativeName}</span>}>
                    <Choice
                      label="From language"
                      options={nativeLanguages.map(
                        (n) => n.nativeName + " (" + n.name + ")",
                      )}
                      value={nativeLang}
                      onChange={setNativeLang}
                    />
                  </Suspense>
                  {nativeLang !== 0 && (
                    <button
                      type="button"
                      className="courseFromClear"
                      aria-label="Reset From language to English"
                      title="Reset to English"
                      onClick={() => setNativeLang(0)}
                    >
                      <X size={13} />
                    </button>
                  )}
                </div>
              </div>

              <div className="courseMenuHead">
                {addingCourse ? "ADD A NEW COURSE" : "MY COURSES"}
              </div>
              {!addingCourse ? (
                <>
                  {courses.map((c) => (
                    <div
                      key={c}
                      className={
                        "courseItemRow" + (c === lang ? " active" : "")
                      }
                    >
                      <button
                        type="button"
                        className="courseItem"
                        onClick={() => {
                          choose(c);
                          setCourseMenu(false);
                        }}
                      >
                        <Flag i={c} />
                        <span>{names[c]}</span>
                        {c === lang && (
                          <Check size={16} className="courseCheck" />
                        )}
                      </button>
                      {courses.length > 1 && (
                        <button
                          type="button"
                          className="courseRemoveBtn"
                          aria-label={`Remove ${names[c]}`}
                          title={`Remove ${names[c]}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            const remaining = courses.filter((x) => x !== c);
                            setCourses(remaining);
                            if (c === lang && remaining.length > 0) {
                              choose(remaining[0]);
                            }
                          }}
                        >
                          <X size={14} />
                        </button>
                      )}
                    </div>
                  ))}
                  <button
                    type="button"
                    className="courseItem add"
                    onClick={() => setAddingCourse(true)}
                  >
                    <span className="addCourseIcon">
                      <Plus size={15} />
                    </span>
                    <span>Add a new course</span>
                  </button>
                </>
              ) : (
                <>
                  {names
                    .map((n, i) => ({ n, i }))
                    .filter(({ i }) => !courses.includes(i))
                    .map(({ n, i }) => (
                      <button
                        key={i}
                        type="button"
                        className="courseItem"
                        onClick={() => {
                          setCourses([...courses, i]);
                          choose(i);
                          setCourseMenu(false);
                          setAddingCourse(false);
                        }}
                      >
                        <Flag i={i} />
                        <span>{n}</span>
                      </button>
                    ))}
                  {courses.length === names.length && (
                    <p className="courseEmpty">All courses added!</p>
                  )}
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
  const preferences = (
    <>
      <label>
        I speak
        <Choice
          label="I speak"
          options={nativeLanguages.map(
            (n) => n.nativeName + " (" + n.name + ")",
          )}
          value={nativeLang}
          onChange={setNativeLang}
        />
      </label>
      <label>
        Proficiency level
        <Choice
          label="Proficiency level"
          options={levels}
          value={levels.indexOf(level)}
          onChange={(i) => setLevel(levels[i])}
        />
      </label>
      <label>
        Learning goal
        <Choice
          label="Learning goal"
          options={goals}
          value={goals.indexOf(goal)}
          onChange={(i) => setGoal(goals[i])}
        />
      </label>
    </>
  );
  const login = pathname === r.login,
    onboarding = pathname === r.onboarding;
  if (pathname === "/")
    return <Landing dark={dark} onToggleDark={() => setDark(!dark)} />;
  if (onboarding && !registering) return <Navigate to={r.register} replace />;
  if (login || onboarding || pathname === r.register)
    return (
      <main className="auth">
        <Logo />
        <form
          key={pathname}
          className={"stack " + (onboarding ? "wide" : "")}
          onSubmit={async (e) => {
            e.preventDefault();
            try {
              if (onboarding) {
                if (onboardStep === 1) {
                  setNativeLang(pendingNative);
                  setOnboardStep(2);
                  return;
                }
                if (pendingLanguage === null) return;
                const nextCourses = courses.includes(pendingLanguage)
                  ? courses
                  : [...courses, pendingLanguage];
                if (getAuthToken() && getApiBase()) {
                  const updated = await apiUpdateProfile({
                    learning_lang: pendingLanguage,
                    native_lang: pendingNative,
                    courses: nextCourses,
                    proficiency_level: level,
                    learning_goal: goal,
                  });
                  if (updated) setAuthUser(updated);
                }
                setNativeLang(pendingNative);
                setCourses(nextCourses);
                choose(pendingLanguage);

                go(r.dashboard, { replace: true });
                return;
              }
              const data = Object.fromEntries(new FormData(e.currentTarget));
              const email = String(data.email || "").trim();
              const password = String(data.password || "");
              const rawName = String(
                data.name || email.split("@")[0] || "Learner",
              ).trim();

              if (getApiBase()) {
                hydratingRef.current = true;
                try {
                  const authRes = login
                    ? await apiLogin({ email, password })
                    : await apiRegister({
                        name: rawName,
                        email,
                        password,
                        learning_lang: lang,
                        native_lang: nativeLang,
                        avatar_url: avatarUrl,
                      });
                  const u = authRes.user;
                  setAuthUser(u);
                  setName(u.name);
                  if (u.avatar_url) setAvatarUrl(u.avatar_url);
                  if (login) {
                    choose(u.learning_lang);
                    setNativeLang(u.native_lang);
                    if (Array.isArray(u.courses) && u.courses.length > 0) {
                      setCourses(u.courses);
                    }
                    if (u.proficiency_level) setLevel(u.proficiency_level);
                    if (u.learning_goal) setGoal(u.learning_goal);
                  }
                } finally {
                  window.setTimeout(() => {
                    hydratingRef.current = false;
                  }, 120);
                }
              } else {
                setName(rawName);
              }
              if (!login) {
                selectLanguage(null);
                setOnboardStep(1);
                setRegistering(true);
              }
              go(login ? r.dashboard : r.onboarding, { replace: true });
            } catch (err) {
              set(err instanceof Error ? err.message : String(err));
            }
          }}
        >
          {onboarding && (
            <div className="onboardSteps">
              <span className={onboardStep === 1 ? "active" : "done"} />
              <span className={onboardStep === 2 ? "active" : ""} />
            </div>
          )}
          <h2>
            {onboarding
              ? onboardStep === 1
                ? "What language do you speak?"
                : "What do you want to learn?"
              : login
                ? "Welcome back"
                : "Create your account"}
          </h2>
          {onboarding ? (
            onboardStep === 1 ? (
              <>
                <small className="onboardSub">
                  We’ll show translations and explanations in this language.
                </small>
                <div className="choices">
                  {nativeLanguages.map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      aria-pressed={pendingNative === n.id}
                      className={pendingNative === n.id ? "selected" : ""}
                      onClick={() => setPendingNative(n.id)}
                    >
                      <span className={"flag fi fis fi-" + n.flag} />
                      {n.nativeName}
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <>
                <small className="onboardSub">
                  Speaking {nativeLanguages[pendingNative]?.nativeName} · Pick
                  your target language
                </small>
                <div className="choices">
                  {names.map((n, i) => (
                    <button
                      key={n}
                      type="button"
                      aria-pressed={pendingLanguage === i}
                      className={pendingLanguage === i ? "selected" : ""}
                      onClick={() => selectLanguage(i)}
                    >
                      <Flag i={i} />
                      {n}
                    </button>
                  ))}
                </div>
              </>
            )
          ) : (
            <>
              {" "}
              {!login && (
                <label>
                  Name
                  <input name="name" required pattern=".*\S.*" />
                </label>
              )}
              <label>
                Email
                <input type="email" name="email" required />
              </label>
              <label>
                Password
                <input
                  type="password"
                  name="password"
                  minLength={8}
                  placeholder="At least 8 characters"
                  required
                />
              </label>
            </>
          )}
          <div className="row" style={{ gap: 10 }}>
            {onboarding && onboardStep === 2 && (
              <Button
                type="button"
                className="secondaryBtn"
                onClick={() => setOnboardStep(1)}
              >
                Back
              </Button>
            )}
            <Button
              style={{ flex: 1 }}
              disabled={
                onboarding && onboardStep === 2 && pendingLanguage === null
              }
            >
              {onboarding ? "Continue" : login ? "Log in" : "Sign up"}
              <ArrowRight />
            </Button>
          </div>
          {notice && <small role="alert">{notice}</small>}
          {!onboarding && login && (
            <small>
              Demo account: <strong>asem@easytalk.ai</strong> · Password:{" "}
              <strong>password123</strong>
            </small>
          )}
          {backend && !onboarding && (
            <div className="providers">
              {["Google", "Apple"].map((p) => (
                <a
                  key={p}
                  className="btn secondaryBtn"
                  href={backend + r.social(p.toLowerCase())}
                >
                  {p}
                </a>
              ))}
            </div>
          )}
          {!onboarding && (
            <Link to={login ? r.register : r.login}>
              {login ? "New here? Sign up" : "Already registered? Log in"}
            </Link>
          )}
        </form>
      </main>
    );
  return (
    <div className="shell">
      <aside className="desktopAside">
        <Logo />
        {nav.map(([label, I, path], idx) => {
          const bgMatch =
            path === r.profile
              ? avatarUrl.match(/backgroundColor=([0-9a-fA-F]{6})/)
              : null;
          const profileVars = bgMatch
            ? ({
                "--nav-bg": `#${bgMatch[1]}`,
                "--nav-edge": `color-mix(in srgb, #${bgMatch[1]} 72%, black)`,
                "--nav-fg": "#18181b",
              } as React.CSSProperties)
            : undefined;
          return (
            <Link
              key={path}
              data-nav={idx}
              style={profileVars}
              className={pathname.startsWith(path) ? "selected" : ""}
              to={path}
            >
              {path === r.profile && avatarUrl ? (
                <span className="navIconBadge navIconBadge--avatar">
                  <img
                    src={avatarUrl}
                    alt=""
                    className="h-full w-full rounded-full object-cover"
                  />
                </span>
              ) : (
                <span className="navIconBadge">
                  <I />
                </span>
              )}
              {label}
            </Link>
          );
        })}
        <div className="px-3.5 pt-4 pb-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[var(--muted-foreground)]">
          Games
        </div>
        <Link
          data-nav={5}
          className={pathname.startsWith(r.letterCatch) ? "selected" : ""}
          to={r.letterCatch}
        >
          <span className="navIconBadge">
            <Gamepad2 />
          </span>
          Letter Catch
        </Link>
        <Link
          data-nav={6}
          className={pathname.startsWith(r.leaderboard) ? "selected" : ""}
          to={r.leaderboard}
        >
          <span className="navIconBadge">
            <Trophy />
          </span>
          Leaderboards
        </Link>
        <button
          type="button"
          className="asideThemeBtn"
          onClick={() => setDark(!dark)}
          aria-label="Toggle light and dark theme"
        >
          {dark ? <Sun size={18} /> : <Moon size={18} />}
          <span>{dark ? "Light theme" : "Dark theme"}</span>
        </button>
      </aside>
      <main>
        {pathname !== r.chat && (
          <div className="toolbar floatingToolbar">
            <div className="mobile">
              <Logo />
            </div>{" "}
            {picker}
          </div>
        )}
        <motion.div
          key={pathname + lang}
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Suspense
            fallback={
              <div role="status" className="routeLoading">
                Loading…
              </div>
            }
          >
            <Routes>
              <Route
                path={r.dashboard}
                element={
                  <Dashboard name={name} lang={lang} nativeLang={nativeLang} />
                }
              />
              <Route
                path="/lessons/:id?"
                element={
                  <Lessons dark={dark} lang={lang} nativeLang={nativeLang} />
                }
              />
              <Route
                path="/quizzes/:id?"
                element={
                  <QuizExperience
                    dark={dark}
                    lang={lang}
                    nativeLang={nativeLang}
                    onToggleDark={() => setDark(!dark)}
                  />
                }
              />
              <Route
                path={r.chat}
                element={
                  <AITutor
                    lang={lang}
                    nativeLang={nativeLang}
                    onSelectLang={choose}
                    onSelectNative={setNativeLang}
                    onRecordMinutes={record}
                    streak={topStreak}
                    dark={dark}
                    onToggleDark={() => setDark(!dark)}
                    avatarUrl={avatarUrl}
                  />
                }
              />
              <Route
                path={r.letterCatch}
                element={<LetterCatchGame lang={lang} nativeLang={nativeLang} />}
              />
              <Route
                path={r.leaderboard}
                element={
                  <LeaderboardPage
                    lang={lang}
                    name={name}
                    avatarUrl={avatarUrl}
                    completedLessons={
                      (
                        JSON.parse(
                          localStorage.getItem("progress" + lang) || "[]",
                        ) as number[]
                      ).filter((p) => p === 100).length
                    }
                  />
                }
              />
              <Route
                path={r.profile}
                element={
                  <div className="pfLayout">
                    <div className="pfMain">
                      <h2>Profile</h2>

                      <div className="pfAvatarBlock">
                        <span className="pfAvatarLabel">Avatar</span>
                        <div className="pfAvatarRow">
                          <div className="pfAvatarRing">
                            <img src={avatarUrl} alt={name || "Profile avatar"} />
                          </div>
                          <div className="pfAvatarPicker">
                            <div className="pfAvatarGrid">
                              {avatarPresets.map((url, idx) => (
                                <button
                                  key={url}
                                  type="button"
                                  aria-label={`Choose avatar ${idx + 1}`}
                                  aria-pressed={avatarUrl === url}
                                  className={
                                    "pfAvatarOption" +
                                    (avatarUrl === url ? " active" : "")
                                  }
                                  onClick={() => setAvatarUrl(url)}
                                >
                                  <img src={url} alt="" />
                                </button>
                              ))}
                              <button
                                type="button"
                                className="pfAvatarShuffle"
                                aria-label="Random DiceBear avatar"
                                title="Randomize avatar"
                                onClick={() => {
                                  const bgs = [
                                    "c7d2fe",
                                    "bae6fd",
                                    "ffb703",
                                    "bbf7d0",
                                    "fbcfe8",
                                    "ddd6fe",
                                  ];
                                  const bg =
                                    bgs[Math.floor(Math.random() * bgs.length)];
                                  const seed = Math.random()
                                    .toString(36)
                                    .slice(2, 9);
                                  setAvatarUrl(
                                    `https://api.dicebear.com/11.x/notionists/svg?seed=${seed}&backgroundColor=${bg}`,
                                  );
                                }}
                              >
                                <Shuffle size={15} />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="pfFormStack">
                        <label>
                          Name
                          <input
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                          />
                        </label>
                        {preferences}
                      </div>

                      <div className="pfFooterMeta">
                        <span className="pfSavedText">
                          {authUser && getAuthToken()
                            ? `Synced automatically to ${authUser.email} · ${authUser.xp} XP (Rank #${authUser.rank})`
                            : "Changes saved automatically on this device"}
                        </span>
                        {notice && <small role="alert">{notice}</small>}
                      </div>
                    </div>

                    <aside className="pfSide">
                      <div className="pfSideBox">
                        <h4>Account</h4>
                        <button
                          type="button"
                          className="pfSideItem active"
                          onClick={() =>
                            window.scrollTo({ top: 0, behavior: "smooth" })
                          }
                        >
                          {authUser ? `${authUser.name} (#${authUser.rank})` : "Profile"}
                        </button>
                        <Link className="pfSideItem" to={r.leaderboard}>
                          Leaderboard ({authUser ? `${authUser.xp} XP` : "View"})
                        </Link>
                        <Link className="pfSideItem" to={r.lessons}>
                          Courses ({courses.length})
                        </Link>
                        <Link className="pfSideItem" to={r.quizzes}>
                          Assessments
                        </Link>
                      </div>

                      <div className="pfSideBox">
                        <h4>Active Track</h4>
                        <div className="pfTrackRow">
                          <span>Speaking</span>
                          <strong>
                            {nativeLanguages[nativeLang]?.nativeName}
                          </strong>
                        </div>
                        <div className="pfTrackRow">
                          <span>Learning</span>
                          <strong>{names[lang]}</strong>
                        </div>
                      </div>

                      <div className="pfSideBox">
                        <h4>Live Tunnel (Vercel Demo)</h4>
                        <input
                          type="url"
                          placeholder="https://xxxx.trycloudflare.com"
                          value={tunnelInput}
                          onChange={(e) => setTunnelInput(e.target.value)}
                          style={{ fontSize: 12, padding: "8px 10px" }}
                        />
                        <div style={{ display: "flex", gap: 6, marginTop: 8 }}>
                          <button
                            type="button"
                            className="pfSideItem active"
                            style={{ flex: 1, textAlign: "center" }}
                            onClick={() => {
                              setStoredTunnelUrl(tunnelInput);
                              set(
                                tunnelInput.trim()
                                  ? "Cloudflare Tunnel connected!"
                                  : "Tunnel cleared (using default).",
                              );
                            }}
                          >
                            Apply
                          </button>
                          {tunnelInput && (
                            <button
                              type="button"
                              className="pfSideItem"
                              onClick={() => {
                                setTunnelInput("");
                                setStoredTunnelUrl("");
                                set("Tunnel reset.");
                              }}
                            >
                              Reset
                            </button>
                          )}
                        </div>
                      </div>

                      {authUser && getAuthToken() ? (
                        <button
                          type="button"
                          className="pfLogoutBtn"
                          onClick={async () => {
                            try {
                              await apiLogout();
                              setAuthUser(null);
                              setName("Learner");
                              go("/");
                            } catch (err) {
                              set(err instanceof Error ? err.message : String(err));
                            }
                          }}
                        >
                          LOG OUT
                        </button>
                      ) : (
                        <Link
                          to={r.login}
                          className="pfLogoutBtn"
                          style={{
                            display: "block",
                            textAlign: "center",
                            textDecoration: "none",
                          }}
                        >
                          LOG IN / SIGN UP
                        </Link>
                      )}
                    </aside>
                  </div>
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </motion.div>
      </main>
      <MobileBottomNav
        avatarUrl={avatarUrl}
        items={[
          ["Dashboard", LayoutGrid, r.dashboard],
          ["Lessons", BookOpen, r.lessons],
          ["Quizzes", Brain, r.quizzes],
          ["Games", Gamepad2, r.letterCatch],
          ["Profile", User, r.profile],
        ]}
      />
      {pathname !== r.chat && pathname !== r.letterCatch && (
        <Link
          to={r.chat}
          className="mobileTutorFab"
          aria-label="Open AI Tutor"
        >
          <MessageCircle size={18} />
          <span>AI Tutor</span>
        </Link>
      )}
    </div>
  );
}
const router = createBrowserRouter([{ path: "*", element: <App /> }]);
createRoot(document.getElementById("root")!).render(
  <MotionConfig reducedMotion="user">
    <RouterProvider router={router} />
    <AudioStatus />
  </MotionConfig>,
);
function AudioStatus() {
  const { phase } = useAudioStatus();
  return (
    <div role="status" className="audioStatus" data-phase={phase}>
      {phase === "loading"
        ? "Loading audio…"
        : phase === "playing"
          ? "Playing"
          : phase === "error"
            ? "Audio unavailable. Check your device voices."
            : ""}
    </div>
  );
}
function day(offset = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toDateString();
}
function record(lang: number, seconds: number) {
  const key = "time" + lang + day();
  localStorage.setItem(
    key,
    String(Number(localStorage.getItem(key)) + seconds),
  );
  void apiRecordActivity(lang, seconds).catch(() => {});
}
function Dashboard({
  name,
  lang,
  nativeLang,
}: {
  name: string;
  lang: number;
  nativeLang: number;
}) {
  const [progress] = useSaved<number[]>("progress" + lang, [0, 0, 0, 0, 0, 0]);
  const week = Array.from({ length: 7 }, (_, i) =>
    Number(localStorage.getItem("time" + lang + day(i - 6))),
  );
  let streak = 0;
  while (Number(localStorage.getItem("time" + lang + day(-streak)))) streak++;
  const completed = progress.filter((p) => p === 100).length;
  const current = Math.max(
    0,
    progress.findIndex((p) => p < 100),
  );
  const currentPct = progress[current] ?? 0;
  const totalWeekMins = +(week.reduce((a, b) => a + b, 0) / 60).toFixed(1);
  const quizScore = localStorage.getItem("score" + lang);
  const nativeInfo = nativeLanguages[nativeLang] ?? nativeLanguages[0];

  const welcomeHeading =
    lang === 6
      ? `¡Bienvenido de nuevo, ${name}!`
      : lang === 7
        ? `Bon retour, ${name} !`
        : lang === 9
          ? `Tekrar hoş geldin, ${name}!`
          : lang === 8
            ? `Willkommen zurück, ${name}!`
            : `Welcome back, ${name}!`;

  return (
    <div className="stack dashWrap">
      <div className="dashHeader">
        <div>
          <h1 className="dashWelcomeTitle" dir="auto">
            {welcomeHeading}
          </h1>
          <p className="dashSub">
            Learning <strong>{names[lang]}</strong> · Explanations in{" "}
            <strong>{nativeInfo.nativeName}</strong>
          </p>
        </div>
        <Link className="btn" to={r.chat}>
          <Mic size={17} />
          Practice speaking
        </Link>
      </div>

      <div className="dashHero">
        <div className="dashHeroBody">
          <span className="dashUnitTag">
            Unit 1 · Lesson {current + 1} of 6
          </span>
          <h3>{topics[current]}</h3>
          <p>
            {currentPct === 0
              ? "Listen to a short real-life dialogue and practice replying out loud."
              : `You’re ${currentPct}% through this lesson. Keep your momentum going.`}
          </p>
          <div className="dashProgressRow">
            <div className="lessonProgressTrack">
              <div
                className="lessonProgressFill"
                style={{ width: `${Math.max(4, currentPct)}%` }}
              />
            </div>
            <span>{currentPct}%</span>
          </div>
          <div className="row flex-wrap" style={{ gap: 10 }}>
            <Link className="btn" to={r.lesson(current + 1)}>
              {currentPct > 0 ? "Continue lesson" : "Start lesson"}
              <ArrowRight size={17} />
            </Link>
            <Link
              className="btn secondaryBtn"
              to={"/chat?topic=" + (current % 3)}
            >
              <Mic size={16} />
              Voice practice
            </Link>
          </div>
        </div>
      </div>

      <div className="dashGrid">
        <div className="card dashStatCard">
          <div className="dashStatTop">
            <span className="dashStatBadge warm">
              <Flame size={18} fill="#F59E0B" color="#D97706" />
            </span>
            <div>
              <span className="dashStatLabel">Daily streak</span>
              <strong className="dashStatVal">
                {streak} {streak === 1 ? "day" : "days"}
              </strong>
            </div>
          </div>
          <div className="streakWeek" aria-label="Last 7 days">
            {week.map((s, i) => {
              const active = s > 0;
              return (
                <div key={i} className="streakDay">
                  <span className={"streakDot" + (active ? " active" : "")}>
                    {active && <Check size={12} strokeWidth={3} />}
                  </span>
                  <small>{day(i - 6).slice(0, 2)}</small>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card dashStatCard">
          <div className="dashStatTop">
            <span className="dashStatBadge blue">
              <BookOpen size={18} />
            </span>
            <div>
              <span className="dashStatLabel">Lessons completed</span>
              <strong className="dashStatVal">{completed} / 6</strong>
            </div>
          </div>
          <div className="dashProgressRow">
            <div className="lessonProgressTrack">
              <div
                className="lessonProgressFill"
                style={{ width: `${Math.round((completed / 6) * 100)}%` }}
              />
            </div>
            <span>{Math.round((completed / 6) * 100)}%</span>
          </div>
          <div className="dashQuizRow">
            <span>Latest quiz score</span>
            <strong>{quizScore ?? "Not taken yet"}</strong>
          </div>
        </div>
      </div>

      <div className="card dashActivityCard">
        <div className="dashActivityHead">
          <div>
            <h3>Speaking activity</h3>
            <p>Minutes practiced this week</p>
          </div>
          <span className="dashTotalBadge">{totalWeekMins} min total</span>
        </div>
        <div className="activityChart">
          {week.map((s, i) => {
            const mins = +(s / 60).toFixed(1);
            const pct = Math.min(
              100,
              Math.round((s / Math.max(...week, 300)) * 100),
            );
            return (
              <div key={i} className="activityCol">
                <span className="activityVal">{mins > 0 ? mins : ""}</span>
                <div className="activityTrack">
                  <div
                    className={"activityFill" + (s > 0 ? " hasData" : "")}
                    style={{ height: `${Math.max(8, pct)}%` }}
                  />
                </div>
                <small>{day(i - 6).slice(0, 3)}</small>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
function Lessons({
  lang,
  nativeLang,
  dark,
}: {
  lang: number;
  nativeLang: number;
  dark: boolean;
}) {
  const { id } = useParams();
  const [progress, save] = useSaved<number[]>(
    "progress" + lang,
    [0, 0, 0, 0, 0, 0],
  );
  const lessonIcons = [
    Coffee,
    Plane,
    Briefcase,
    ShoppingBag,
    Utensils,
    BookOpen,
  ];
  const activeIdx = Math.max(
    0,
    progress.findIndex((p) => p < 100),
  );
  const completedCount = progress.filter((p) => p === 100).length;
  const pathOffsets = [0, -44, -62, -26, 36, 56];

  if (id) {
    const i = Number(id) - 1;
    if (!topics[i]) return <Navigate to={r.lessons} />;
    return (
      <LessonSession
        dark={dark}
        lang={lang}
        lessonIndex={i}
        nativeLang={nativeLang}
        onComplete={() => {
          save(progress.map((v, j) => (j === i ? 100 : v)));
          void apiSaveLessonProgress({
            lang_index: lang,
            lesson_index: i,
            progress: 100,
          }).catch(() => {});
        }}
      />
    );
  }

  return (
    <div className="duoLearnLayout" data-topic={activeIdx}>
      <div className="duoPathCol">
        <div className="duoUnitBanner">
          <div>
            <span className="duoUnitKicker">
              SECTION 1, UNIT 1 · {names[lang].toUpperCase()}
            </span>
            <h2>{topics[activeIdx]}</h2>
          </div>
          <Link className="duoGuideBtn" to={r.lesson(activeIdx + 1)}>
            <BookOpen size={16} />
            <span>GUIDEBOOK</span>
          </Link>
        </div>

        <div className="duoPathTrack">
          {topics.map((name, i) => {
            const pct = progress[i] ?? 0;
            const isDone = pct === 100;
            const isActive = i === activeIdx;
            const Icon = lessonIcons[i % lessonIcons.length];
            const offset = pathOffsets[i % pathOffsets.length];

            return (
              <div
                key={name}
                className="duoNodeRow"
                data-topic={i}
                style={{
                  transform: `translateX(${offset}px)`,
                  animationDelay: `${i * 85}ms`,
                }}
              >
                {isActive && !isDone && (
                  <span className="duoStartPill">
                    {pct > 0 ? "CONTINUE" : "START"}
                  </span>
                )}
                <Link
                  to={r.lesson(i + 1)}
                  className={
                    "duoNodeBtn " +
                    (isDone ? "done" : isActive ? "active" : "upcoming")
                  }
                  aria-label={`${name} (${pct}%)`}
                  title={`${name} · ${levels[i % 3]}`}
                >
                  {isDone ? (
                    <Check size={24} strokeWidth={3} />
                  ) : isActive ? (
                    <Star size={24} fill="currentColor" />
                  ) : (
                    <Icon size={22} />
                  )}
                </Link>
                <span className="duoNodeLabel">{name}</span>
              </div>
            );
          })}
        </div>

        <div className="duoUnitDivider">
          <span />
          <small>Unit 1 · {completedCount} of 6 completed</small>
          <span />
        </div>
      </div>

      <aside className="duoSideCol">
        <div className="duoSideCard">
          <h3>Course Progress</h3>
          <div className="lessonMilestones" aria-hidden>
            {lessonIcons.map((Icon, i) => (
              <span key={i} data-topic={i} data-done={progress[i] === 100}>
                {progress[i] === 100 ? <Check size={16} /> : <Icon size={16} />}
              </span>
            ))}
          </div>
          <p>
            {completedCount === 6
              ? "All lessons in Unit 1 completed!"
              : `Next up: ${topics[activeIdx]}`}
          </p>
          <div className="lessonProgressRow">
            <div className="lessonProgressTrack">
              <div
                className="lessonProgressFill"
                style={{
                  width: `${Math.round((completedCount / 6) * 100)}%`,
                }}
              />
            </div>
            <small>{completedCount}/6</small>
          </div>
          <Link className="btn" to={r.lesson(activeIdx + 1)}>
            {completedCount === 6 ? "REVIEW UNIT" : "CONTINUE LESSON"}
          </Link>
        </div>
      </aside>
    </div>
  );
}
