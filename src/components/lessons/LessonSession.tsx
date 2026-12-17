import { type LangKey, tKey, LESSON_WORDS } from "@/lessonWords";
import { useEffect, useMemo, useState } from "react";
import { ExitPractice } from "@/components/ExitPractice";
import { useNavigate } from "react-router-dom";
import {
  BookOpen,
  Briefcase,
  Check,
  Coffee,
  Dog,
  Droplets,
  Heart,
  Home,
  Luggage,
  Sparkles,
  Volume2,
  X,
  type LucideIcon,
} from "lucide-react";
import WordBank from "@/components/ui/word-bank";
import { routes as r } from "@/config/laravelRoutes";
import { names, topics } from "@/data";
import {
  lookupEnglishPronunciation,
  playPronunciation,
  stopPronunciation,
} from "@/lib/pronunciation";

interface VisualChoice {
  label: string;
  meaning: string;
  icon: LucideIcon;
  color: string;
}

type LessonStep =
  | {
      kind: "new_word_visual";
      prompt: string;
      targetMeaning: string;
      answerLabel: string;
      choices: VisualChoice[];
    }
  | {
      kind: "pairs";
      prompt: string;
      pairs: { left: string; right: string }[];
    }
  | {
      kind: "write_tiles";
      prompt: string;
      phrase: string;
      words: string[];
      answers: string[];
    }
  | {
      kind: "meaning";
      prompt: string;
      word: string;
      options: string[];
      answer: string;
    };

function nKey(nativeLang: number, target: LangKey): LangKey {
  const raw: LangKey =
    nativeLang === 1
      ? "ar"
      : nativeLang === 2
        ? "es"
        : nativeLang === 3
          ? "fr"
          : nativeLang === 5
            ? "tr"
            : nativeLang === 4
              ? "de"
              : "en";
  return raw === target ? "ar" : raw;
}

function buildLessonSteps(
  lessonIdx: number,
  lang: number,
  nativeLang: number,
): LessonStep[] {
  const tk = tKey(lang);
  const nk = nKey(nativeLang, tk);
  const tw = LESSON_WORDS[tk];
  const nw = LESSON_WORDS[nk];
  const nativeName =
    nk === "ar"
      ? "Arabic"
      : nk === "es"
        ? "Spanish"
        : nk === "fr"
          ? "French"
          : nk === "tr"
            ? "Turkish"
            : nk === "de"
              ? "German"
              : "English";

  const visualTopics: VisualChoice[][] = [
    [
      { label: tw.coffee, meaning: nw.coffee, icon: Coffee, color: "#f59e0b" },
      { label: tw.water, meaning: nw.water, icon: Droplets, color: "#0ea5e9" },
      { label: tw.book, meaning: nw.book, icon: BookOpen, color: "#6366f1" },
    ],
    [
      {
        label: tw.suitcase,
        meaning: nw.suitcase,
        icon: Luggage,
        color: "#0ea5e9",
      },
      { label: tw.house, meaning: nw.house, icon: Home, color: "#10b981" },
      { label: tw.dog, meaning: nw.dog, icon: Dog, color: "#f59e0b" },
    ],
    [
      { label: tw.work, meaning: nw.work, icon: Briefcase, color: "#6366f1" },
      { label: tw.book, meaning: nw.book, icon: BookOpen, color: "#ec4899" },
      { label: tw.coffee, meaning: nw.coffee, icon: Coffee, color: "#f59e0b" },
    ],
  ];

  const visualSet = visualTopics[lessonIdx % 3];
  const targetVisual = visualSet[0];

  const step1: LessonStep = {
    kind: "new_word_visual",
    prompt: `Which one of these is “${targetVisual.meaning}”?`,
    targetMeaning: targetVisual.meaning,
    answerLabel: targetVisual.label,
    choices: [visualSet[1], visualSet[0], visualSet[2]],
  };

  const step2: LessonStep = {
    kind: "pairs",
    prompt: "Select the matching pairs",
    pairs: [
      { left: nw.dog, right: tw.dog },
      { left: nw.coffee, right: tw.coffee },
      { left: nw.book, right: tw.book },
      { left: nw.house, right: tw.house },
      { left: nw.suitcase, right: tw.suitcase },
    ],
  };

  const step3: LessonStep = {
    kind: "write_tiles",
    prompt: `Write this in ${nativeName}`,
    phrase: lessonIdx % 3 === 1 ? tw.mySuitcase : tw.aCoffee,
    words:
      lessonIdx % 3 === 1
        ? [nw.mySuitcase, nw.book, nw.house, nw.dog].flatMap((w) =>
            w.split(" "),
          )
        : [nw.aCoffee, nw.water, nw.bread, nw.book].flatMap((w) =>
            w.split(" "),
          ),
    answers: [lessonIdx % 3 === 1 ? nw.mySuitcase : nw.aCoffee],
  };

  const step4: LessonStep = {
    kind: "meaning",
    prompt: "Select the correct meaning",
    word: nw.suitcase,
    options: [tw.book, tw.house, tw.suitcase],
    answer: tw.suitcase,
  };

  return [step1, step2, step3, step4];
}

export interface LessonSessionProps {
  lessonIndex: number;
  lang: number;
  nativeLang: number;
  dark: boolean;
  onComplete: () => void;
}

export function LessonSession({
  lessonIndex,
  lang,
  nativeLang,
  dark,
  onComplete,
}: LessonSessionProps) {
  const navigate = useNavigate();
  const steps = useMemo(
    () => buildLessonSteps(lessonIndex, lang, nativeLang),
    [lessonIndex, lang, nativeLang],
  );
  const [stepIdx, setStepIdx] = useState(0);
  const [hearts, setHearts] = useState(5);
  const [verdict, setVerdict] = useState<boolean | null>(null);
  const [pickedVisual, setPickedVisual] = useState<string | null>(null);
  const [pickedMeaning, setPickedMeaning] = useState<string | null>(null);
  const [selLeft, setSelLeft] = useState<number | null>(null);
  const [selRight, setSelRight] = useState<number | null>(null);
  const [matched, setMatched] = useState<number[]>([]);
  const [wrongPair, setWrongPair] = useState(false);
  const [phoneticHint, setPhoneticHint] = useState<string | null>(null);

  const total = steps.length;
  useEffect(() => stopPronunciation, [stepIdx]);
  const done = stepIdx >= total;
  const current = !done ? steps[stepIdx] : null;

  useEffect(() => {
    setVerdict(null);
    setPickedVisual(null);
    setPickedMeaning(null);
    setSelLeft(null);
    setSelRight(null);
    setMatched([]);
    setWrongPair(false);
    setPhoneticHint(null);
  }, [stepIdx, lessonIndex, lang, nativeLang]);

  useEffect(() => {
    if (!current || lang >= 6) return;
    const wordToLookup =
      current.kind === "new_word_visual"
        ? current.answerLabel
        : current.kind === "meaning"
          ? current.answer
          : null;
    if (!wordToLookup) return;
    let active = true;
    lookupEnglishPronunciation(wordToLookup).then((info) => {
      if (active && info?.phonetic) setPhoneticHint(info.phonetic);
    });
    return () => {
      active = false;
    };
  }, [current, lang]);

  if (done) {
    return (
      <div className="quizStage lsStage">
        <div className="lsDoneCard">
          <span className="completeBadge">
            <Check size={28} />
          </span>
          <h2>Lesson Complete!</h2>
          <p>
            You finished <strong>{topics[lessonIndex]}</strong> with{" "}
            <strong>{hearts}</strong> hearts remaining.
          </p>
          <div className="row" style={{ gap: 12 }}>
            <button
              type="button"
              className="qzPrimaryAction"
              onClick={() => navigate(r.lessons)}
            >
              Back to Lessons
            </button>
            <button
              type="button"
              className="qzGhostBtn"
              onClick={() => navigate(r.quiz((lessonIndex % 3) + 1))}
            >
              Take Quiz
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!current) return null;

  const rightOrder = [2, 3, 0, 4, 1];

  const handleVerdict = (ok: boolean) => {
    if (verdict !== null) return;
    setVerdict(ok);
    if (!ok) setHearts((h) => Math.max(0, h - 1));
  };

  const nextStep = () => {
    if (stepIdx === total - 1) {
      onComplete();
    }
    setStepIdx((i) => i + 1);
  };

  const handlePair = (side: "left" | "right", visualIdx: number) => {
    if (verdict !== null || wrongPair || current.kind !== "pairs") return;
    if (side === "left") {
      if (matched.includes(visualIdx)) return;
      if (selRight !== null) {
        if (visualIdx === selRight) {
          const next = [...matched, visualIdx];
          setMatched(next);
          setSelLeft(null);
          setSelRight(null);
          if (next.length === current.pairs.length) handleVerdict(true);
        } else {
          setSelLeft(visualIdx);
          setWrongPair(true);
          window.setTimeout(() => {
            setSelLeft(null);
            setSelRight(null);
            setWrongPair(false);
          }, 420);
        }
      } else {
        setSelLeft(visualIdx);
      }
    } else {
      const realIdx = rightOrder[visualIdx] ?? visualIdx;
      if (matched.includes(realIdx)) return;
      playPronunciation(current.pairs[realIdx].right, lang);
      if (selLeft !== null) {
        if (selLeft === realIdx) {
          const next = [...matched, realIdx];
          setMatched(next);
          setSelLeft(null);
          setSelRight(null);
          if (next.length === current.pairs.length) handleVerdict(true);
        } else {
          setSelRight(realIdx);
          setWrongPair(true);
          window.setTimeout(() => {
            setSelLeft(null);
            setSelRight(null);
            setWrongPair(false);
          }, 420);
        }
      } else {
        setSelRight(realIdx);
      }
    }
  };

  const canCheck =
    (current.kind === "new_word_visual" && pickedVisual !== null) ||
    (current.kind === "meaning" && pickedMeaning !== null);

  const checkAnswer = () => {
    if (current.kind === "new_word_visual" && pickedVisual) {
      handleVerdict(pickedVisual === current.answerLabel);
    } else if (current.kind === "meaning" && pickedMeaning) {
      handleVerdict(pickedMeaning === current.answer);
    }
  };

  return (
    <div className="quizStage qzSession lsStage">
      {/* Top Bar: X + Progress + Hearts */}
      <header className="qzSessionTop">
        <ExitPractice
          kind="lesson"
          to={r.lessons}
          step={stepIdx + 1}
          total={total}
        />

        <div
          className="qzSegmentedBar"
          role="progressbar"
          aria-valuenow={stepIdx + 1}
          aria-valuemax={total}
        >
          {steps.map((_, idx) => (
            <span
              key={idx}
              className={
                "qzSegment " +
                (idx < stepIdx ? "ok" : idx === stepIdx ? "active" : "")
              }
            />
          ))}
        </div>

        <span className="lsHeartsPill" title="Hearts remaining">
          <Heart size={16} fill="#ef4444" color="#ef4444" />
          <span>{hearts}</span>
        </span>
      </header>

      {/* Main Centered Lesson Content */}
      <div className="qzSessionCanvas">
        <div className="qzQuestionFrame">
          {current.kind !== "write_tiles" && (
            <div className="qzPromptHeader">
              {(current.kind === "new_word_visual" ||
                current.kind === "meaning") && (
                <div className="lsNewWordTag">
                  <Sparkles size={13} />
                  <span>NEW WORD</span>
                </div>
              )}
              <h2>{current.prompt}</h2>
            </div>
          )}

          {/* 1. NEW WORD Visual Choice Grid */}
          {current.kind === "new_word_visual" && (
            <div className="lsVisualGrid">
              {current.choices.map((c, idx) => {
                const Icon = c.icon;
                const active = pickedVisual === c.label;
                const ok = verdict !== null && c.label === current.answerLabel;
                const bad =
                  verdict === false &&
                  active &&
                  c.label !== current.answerLabel;
                return (
                  <button
                    key={c.label}
                    type="button"
                    disabled={verdict !== null}
                    className={
                      "lsVisualCard" +
                      (active ? " selected" : "") +
                      (ok ? " matched" : "") +
                      (bad ? " wrong" : "")
                    }
                    onClick={() => {
                      setPickedVisual(c.label);
                      playPronunciation(c.label, lang);
                    }}
                  >
                    <span
                      className="lsVisualArt"
                      style={{ color: c.color, background: `${c.color}16` }}
                    >
                      <Icon size={40} strokeWidth={1.8} />
                    </span>
                    <div className="lsVisualFoot">
                      <span className="lsVisualLabel">{c.label}</span>
                      <span className="qzKeyHint">{idx + 1}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* 2. Matching Pairs */}
          {current.kind === "pairs" && (
            <div className="qzPairsGrid">
              <div className="qzPairsCol">
                {current.pairs.map((p, idx) => {
                  const isDone = matched.includes(idx);
                  const isSel = selLeft === idx;
                  return (
                    <button
                      key={p.left}
                      type="button"
                      disabled={isDone}
                      className={
                        "qzChoiceCard pair" +
                        (isSel ? " selected" : "") +
                        (isDone ? " matched" : "") +
                        (isSel && wrongPair ? " wrong" : "")
                      }
                      onClick={() => handlePair("left", idx)}
                    >
                      <span className="qzKeyHint">{idx + 1}</span>
                      <span className="qzChoiceText" dir="auto">
                        {p.left}
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="qzPairsCol">
                {rightOrder.map((realIdx, visualIdx) => {
                  const p = current.pairs[realIdx];
                  if (!p) return null;
                  const isDone = matched.includes(realIdx);
                  const isSel = selRight === realIdx;
                  return (
                    <button
                      key={p.right}
                      type="button"
                      disabled={isDone}
                      className={
                        "qzChoiceCard pair" +
                        (isSel ? " selected" : "") +
                        (isDone ? " matched" : "") +
                        (isSel && wrongPair ? " wrong" : "")
                      }
                      onClick={() => handlePair("right", visualIdx)}
                    >
                      <span className="qzKeyHint">
                        {visualIdx === 4 ? 0 : visualIdx + 6}
                      </span>
                      <Volume2 size={15} className="qzPairSpeaker" />
                      <span className="qzChoiceText" dir="auto">
                        {p.right}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* 3. NEW WORD Write This With WordBank */}
          {current.kind === "write_tiles" && (
            <div className="qzWordBankWrap">
              <div className="lsNewWordTag" style={{ marginBottom: 8 }}>
                <Sparkles size={13} />
                <span>NEW WORD · {names[lang].split(" ")[0]}</span>
              </div>
              <WordBank
                key={stepIdx}
                audioControls={
                  <div className="lsSpeakPromptRow">
                    <button
                      type="button"
                      className="qzIconCircle"
                      onClick={() => playPronunciation(current.phrase, lang)}
                      aria-label="Listen"
                    >
                      <Volume2 size={16} />
                    </button>
                    <button
                      className="qzAudioSlowPill"
                      onClick={() =>
                        playPronunciation(current.phrase, lang, 0.64)
                      }
                    >
                      Slow
                    </button>
                  </div>
                }
                instruction={current.prompt}
                prompt={current.phrase}
                words={current.words}
                answers={current.answers}
                theme={dark ? "dark" : "light"}
                onContinue={() => nextStep()}
                onSkip={() => nextStep()}
              />
            </div>
          )}

          {/* 4. Select the Correct Meaning */}
          {current.kind === "meaning" && (
            <div className="qzMeaningStage">
              <div className="qzPromptTokenCard">
                <span dir="auto">{current.word}</span>
                {phoneticHint && (
                  <small className="lsPhoneticHint">{phoneticHint}</small>
                )}
              </div>

              <div className="qzOptionsStack">
                {current.options.map((opt, idx) => {
                  const active = pickedMeaning === opt;
                  const ok = verdict !== null && opt === current.answer;
                  const bad =
                    verdict === false && active && opt !== current.answer;
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={verdict !== null}
                      className={
                        "qzChoiceCard" +
                        (active ? " selected" : "") +
                        (ok ? " matched" : "") +
                        (bad ? " wrong" : "")
                      }
                      onClick={() => {
                        setPickedMeaning(opt);
                        playPronunciation(opt, lang);
                      }}
                    >
                      <span className="qzKeyHint">{idx + 1}</span>
                      <span className="qzChoiceText" dir="auto">
                        {opt}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Bar */}
      {current.kind !== "write_tiles" && (
        <footer
          className={
            "qzBottomDock " +
            (verdict === null ? "idle" : verdict ? "ok" : "miss")
          }
        >
          {verdict === null ? (
            <div className="qzBottomInner">
              <button type="button" className="qzGhostBtn" onClick={nextStep}>
                Skip
              </button>
              {current.kind !== "pairs" && (
                <button
                  type="button"
                  className="qzPrimaryAction"
                  disabled={!canCheck}
                  onClick={checkAnswer}
                >
                  Check
                </button>
              )}
            </div>
          ) : (
            <div className="qzBottomInner">
              <div className="qzVerdictInfo">
                <span className="qzVerdictIcon">
                  {verdict ? <Check size={18} /> : <X size={18} />}
                </span>
                <div>
                  <strong>{verdict ? "Nicely done!" : "Correct answer"}</strong>
                  {!verdict && current.kind !== "pairs" && (
                    <p dir="auto">
                      {current.kind === "meaning"
                        ? current.answer
                        : current.answerLabel}
                    </p>
                  )}
                </div>
              </div>
              <button
                type="button"
                className="qzPrimaryAction"
                onClick={nextStep}
              >
                Continue
              </button>
            </div>
          )}
        </footer>
      )}
    </div>
  );
}
