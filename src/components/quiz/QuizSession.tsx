import { useCallback, useEffect, useMemo, useState } from "react";
import { ExitPractice } from "@/components/ExitPractice";
import { useNavigate, useParams } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Clock,
  Flame,
  Moon,
  Sun,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { HaloCardButton } from "@/components/ui/halo-card";
import WordBank from "@/components/ui/word-bank";
import { routes as r } from "@/config/laravelRoutes";
import { playPronunciation, stopPronunciation } from "@/lib/pronunciation";
import {
  buildQuizQuestions,
  QUIZ_CATALOG,
  saveQuizRecord,
  type RichQuizQuestion,
} from "./quizCatalog";
import { QuizHub } from "./QuizHub";
import { QuizResults, type QuestionAttempt } from "./QuizResults";

export interface QuizExperienceProps {
  lang: number;
  nativeLang: number;
  dark: boolean;
  onToggleDark: () => void;
}

function formatTimer(sec: number) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function QuizExperience({
  lang,
  nativeLang,
  dark,
  onToggleDark,
}: QuizExperienceProps) {
  const { id } = useParams();
  if (!id) {
    return <QuizHub lang={lang} />;
  }
  return (
    <QuizActiveSession
      dark={dark}
      key={`${id}-${lang}-${nativeLang}`}
      lang={lang}
      nativeLang={nativeLang}
      onToggleDark={onToggleDark}
      quizId={Number(id)}
    />
  );
}

interface QuizActiveSessionProps {
  quizId: number;
  lang: number;
  nativeLang: number;
  dark: boolean;
  onToggleDark: () => void;
}

function QuizActiveSession({
  quizId,
  lang,
  nativeLang,
  dark,
  onToggleDark,
}: QuizActiveSessionProps) {
  const navigate = useNavigate();
  const reduced = useReducedMotion();
  const quizDef = useMemo(
    () => QUIZ_CATALOG.find((q) => q.id === quizId) ?? null,
    [quizId],
  );

  const fullQuestions = useMemo(
    () => (quizDef ? buildQuizQuestions(quizDef.id, lang, nativeLang) : []),
    [quizDef, lang, nativeLang],
  );

  const [questions, setQuestions] = useState<RichQuizQuestion[]>(fullQuestions);
  const [stepIdx, setStepIdx] = useState(0);
  const [attempts, setAttempts] = useState<QuestionAttempt[]>([]);
  const [verdict, setVerdict] = useState<boolean | null>(null);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [autoAudio, setAutoAudio] = useState(true);
  const [xpEarned, setXpEarned] = useState(0);

  // Per-question interactive state
  const [selLeft, setSelLeft] = useState<number | null>(null);
  const [selRight, setSelRight] = useState<number | null>(null);
  const [matchedPairs, setMatchedPairs] = useState<number[]>([]);
  const [pairMistakes, setPairMistakes] = useState(0);
  const [wrongFlash, setWrongFlash] = useState(false);
  const [pickedOption, setPickedOption] = useState<string | null>(null);
  const [tileOrder, setTileOrder] = useState<number[]>([]);
  const [blankInput, setBlankInput] = useState("");

  const total = questions.length;
  const isComplete = total > 0 && stepIdx >= total;
  const currentQ = !isComplete ? questions[stepIdx] : null;

  const speakPhrase = useCallback(
    (text: string, rate = 0.94) => {
      playPronunciation(text, lang, rate);
    },
    [lang],
  );

  useEffect(() => {
    return stopPronunciation;
  }, [stepIdx]);

  // Reset per-question inputs when step changes
  useEffect(() => {
    setSelLeft(null);
    setSelRight(null);
    setMatchedPairs([]);
    setPairMistakes(0);
    setWrongFlash(false);
    setPickedOption(null);
    setTileOrder([]);
    setBlankInput("");
    setVerdict(null);
  }, [stepIdx, questions]);

  // Auto-play audio prompt on listening & fill-blank steps
  useEffect(() => {
    if (!autoAudio || !currentQ) return;
    if (currentQ.type === "listen_tiles" || currentQ.type === "fill_blank") {
      const id = window.setTimeout(() => {
        speakPhrase(currentQ.audioText, 0.92);
      }, 220);
      return () => window.clearTimeout(id);
    }
  }, [autoAudio, currentQ, speakPhrase]);

  // Live timer while answering
  useEffect(() => {
    if (!quizDef || isComplete || verdict !== null) return;
    const t = window.setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, [quizDef, isComplete, verdict]);

  const recordVerdict = useCallback(
    (ok: boolean, skipped = false, response?: string) => {
      if (!currentQ || !quizDef || verdict !== null) return;
      setVerdict(ok);
      const nextStreak = ok ? streak + 1 : 0;
      const nextBest = Math.max(bestStreak, nextStreak);
      setStreak(nextStreak);
      setBestStreak(nextBest);

      const nextAttempts: QuestionAttempt[] = [
        ...attempts,
        { question: currentQ, correct: ok, skipped, response },
      ];
      setAttempts(nextAttempts);

      if (stepIdx === total - 1) {
        const finalCorrect = nextAttempts.filter((a) => a.correct).length;
        const saved = saveQuizRecord(
          lang,
          quizDef.id,
          finalCorrect,
          total,
          elapsedSec,
          quizDef.xpReward,
        );
        setXpEarned(
          Math.round((finalCorrect / Math.max(1, total)) * quizDef.xpReward),
        );
        void saved;
      }
    },
    [
      attempts,
      bestStreak,
      currentQ,
      elapsedSec,
      lang,
      quizDef,
      stepIdx,
      streak,
      total,
      verdict,
    ],
  );

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [stepIdx]);
  const advanceStep = useCallback(() => {
    setStepIdx((i) => i + 1);
  }, []);

  const canCheck = useMemo(() => {
    if (!currentQ || verdict !== null) return false;
    if (currentQ.type === "meaning") return pickedOption !== null;
    if (currentQ.type === "listen_tiles") return tileOrder.length > 0;
    if (currentQ.type === "fill_blank") return blankInput.trim().length > 0;
    return false;
  }, [blankInput, currentQ, pickedOption, tileOrder.length, verdict]);

  const checkCurrent = useCallback(() => {
    if (!currentQ || verdict !== null) return;
    if (currentQ.type === "meaning" && pickedOption !== null) {
      recordVerdict(pickedOption === currentQ.answer, false, pickedOption);
    } else if (currentQ.type === "listen_tiles") {
      const built = tileOrder
        .map((idx) => currentQ.bank[idx])
        .join(" ")
        .trim();
      const target = currentQ.answerTokens.join(" ").trim().toLowerCase();
      recordVerdict(built.toLowerCase() === target, false, built);
    } else if (currentQ.type === "fill_blank") {
      recordVerdict(
        blankInput.trim().toLowerCase() ===
          currentQ.answer.trim().toLowerCase(),
        false,
        blankInput.trim(),
      );
    }
  }, [blankInput, currentQ, pickedOption, recordVerdict, tileOrder, verdict]);

  const skipCurrent = useCallback(() => {
    if (!currentQ || verdict !== null) return;
    recordVerdict(false, true);
  }, [currentQ, recordVerdict, verdict]);

  // Keyboard shortcuts for meaning options (1-3) and Enter
  useEffect(() => {
    if (!currentQ || currentQ.type === "translate_tiles") return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as Element)?.closest("input, textarea")) {
        if (e.key === "Enter") {
          e.preventDefault();
          if (verdict !== null) advanceStep();
          else if (canCheck) checkCurrent();
        }
        return;
      }
      if (
        currentQ.type === "meaning" &&
        verdict === null &&
        /^[1-3]$/.test(e.key)
      ) {
        const opt = currentQ.options[Number(e.key) - 1];
        if (opt) {
          e.preventDefault();
          setPickedOption(opt);
          speakPhrase(opt);
        }
      } else if (e.key === "Enter") {
        e.preventDefault();
        if (verdict !== null) advanceStep();
        else if (canCheck) checkCurrent();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [advanceStep, canCheck, checkCurrent, currentQ, speakPhrase, verdict]);

  // Invalid quiz ID error state
  if (!quizDef) {
    return (
      <div className="qzErrorState" role="alert">
        <span className="qzErrorIcon">
          <AlertCircle size={24} />
        </span>
        <h2>Assessment not found</h2>
        <p>
          This assessment doesn’t exist or may have moved. Choose one from the
          catalog to start practicing.
        </p>
        <HaloCardButton onClick={() => navigate(r.quizzes)}>
          <ArrowLeft size={15} />
          <span>Return to Assessments</span>
        </HaloCardButton>
      </div>
    );
  }

  // Results & Performance Breakdown screen
  if (isComplete) {
    return (
      <div className="quizStage qzResultsStage">
        <QuizResults
          attempts={attempts}
          bestStreak={bestStreak}
          onPlayAudio={(txt) => speakPhrase(txt, 0.92)}
          onRetryAll={() => {
            setQuestions(fullQuestions);
            setStepIdx(0);
            setAttempts([]);
            setElapsedSec(0);
            setStreak(0);
            setBestStreak(0);
          }}
          onRetryMissed={() => {
            const missed = attempts
              .filter((a) => !a.correct)
              .map((a) => a.question);
            if (missed.length > 0) {
              setQuestions(missed);
              setStepIdx(0);
              setAttempts([]);
              setElapsedSec(0);
              setStreak(0);
              setBestStreak(0);
            }
          }}
          quiz={quizDef}
          timeSec={elapsedSec}
          xpEarned={xpEarned}
        />
      </div>
    );
  }

  if (!currentQ) return null;

  const rightShuffledOrder = [1, 3, 0, 2];

  const handlePairSelect = (side: "left" | "right", visualIdx: number) => {
    if (verdict !== null || wrongFlash || currentQ.type !== "pairs") return;
    if (side === "left") {
      if (matchedPairs.includes(visualIdx)) return;
      speakPhrase(currentQ.pairs[visualIdx]?.target ?? "");
      if (selRight !== null) {
        if (visualIdx === selRight) {
          const next = [...matchedPairs, visualIdx];
          setMatchedPairs(next);
          setSelLeft(null);
          setSelRight(null);
          if (next.length === currentQ.pairs.length) {
            recordVerdict(pairMistakes <= 1);
          }
        } else {
          setSelLeft(visualIdx);
          setPairMistakes((m) => m + 1);
          setWrongFlash(true);
          window.setTimeout(() => {
            setSelLeft(null);
            setSelRight(null);
            setWrongFlash(false);
          }, 460);
        }
      } else {
        setSelLeft(visualIdx);
      }
    } else {
      const realIdx = rightShuffledOrder[visualIdx] ?? visualIdx;
      if (matchedPairs.includes(realIdx)) return;
      if (selLeft !== null) {
        if (selLeft === realIdx) {
          const next = [...matchedPairs, realIdx];
          setMatchedPairs(next);
          setSelLeft(null);
          setSelRight(null);
          if (next.length === currentQ.pairs.length) {
            recordVerdict(pairMistakes <= 1);
          }
        } else {
          setSelRight(realIdx);
          setPairMistakes((m) => m + 1);
          setWrongFlash(true);
          window.setTimeout(() => {
            setSelLeft(null);
            setSelRight(null);
            setWrongFlash(false);
          }, 460);
        }
      } else {
        setSelRight(realIdx);
      }
    }
  };

  return (
    <div className="quizStage qzSession">
      {/* Precision Distraction-Free Top Bar */}
      <header className="qzSessionTop">
        <ExitPractice
          kind="assessment"
          to={r.quizzes}
          step={stepIdx + 1}
          total={total}
        />

        <div
          aria-label={`Progress: step ${stepIdx + 1} of ${total}`}
          className="qzSegmentedBar"
          role="progressbar"
          aria-valuemax={total}
          aria-valuemin={1}
          aria-valuenow={stepIdx + 1}
        >
          {questions.map((qItem, idx) => {
            const past = attempts[idx];
            const stateClass = past
              ? past.correct
                ? "ok"
                : "miss"
              : idx === stepIdx
                ? "active"
                : "";
            return (
              <span key={qItem.id} className={"qzSegment " + stateClass} />
            );
          })}
        </div>

        <div className="qzTopControls">
          {streak >= 2 && (
            <span className="qzComboPill" title="Current streak">
              <Flame size={14} />
              <span>{streak}x</span>
            </span>
          )}

          <span className="qzTimerPill">
            <Clock size={13} />
            <span>{formatTimer(elapsedSec)}</span>
          </span>

          <button
            type="button"
            aria-label={
              autoAudio ? "Mute audio prompts" : "Enable audio prompts"
            }
            className="qzIconCircle"
            onClick={() => setAutoAudio((a) => !a)}
            title={autoAudio ? "Audio on" : "Audio muted"}
          >
            {autoAudio ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>

          <button
            type="button"
            aria-label="Toggle theme"
            className="qzIconCircle"
            onClick={onToggleDark}
            title={dark ? "Switch to light theme" : "Switch to dark theme"}
          >
            {dark ? <Sun size={16} /> : <Moon size={16} />}
          </button>
        </div>
      </header>

      {/* Main Centered Question Canvas */}
      <div className="qzSessionCanvas">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentQ.id + "-" + stepIdx}
            animate={{ opacity: 1, x: 0 }}
            className="qzQuestionFrame"
            exit={reduced ? { opacity: 0 } : { opacity: 0, x: -18 }}
            initial={reduced ? { opacity: 1 } : { opacity: 0, x: 18 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
          >
            {currentQ.type !== "translate_tiles" && (
              <div className="qzPromptHeader">
                <div className="qzSkillEyebrow">
                  <span>{quizDef.title}</span>
                  <span>·</span>
                  <span>{currentQ.skill}</span>
                </div>
                <h2>{currentQ.prompt}</h2>
                <p>{currentQ.subtitle}</p>
              </div>
            )}

            {/* 1. PAIRS */}
            {currentQ.type === "pairs" && (
              <div className="qzPairsGrid">
                <div className="qzPairsCol">
                  {currentQ.pairs.map((p, idx) => {
                    const done = matchedPairs.includes(idx);
                    const sel = selLeft === idx;
                    return (
                      <button
                        key={p.target + idx}
                        type="button"
                        disabled={done}
                        className={
                          "qzChoiceCard pair" +
                          (sel ? " selected" : "") +
                          (done ? " matched" : "") +
                          (sel && wrongFlash ? " wrong" : "")
                        }
                        onClick={() => handlePairSelect("left", idx)}
                      >
                        <span className="qzKeyHint">{idx + 1}</span>
                        <Volume2 size={16} className="qzPairSpeaker" />
                        <span className="qzChoiceText" dir="auto">
                          {p.target}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="qzPairsCol">
                  {rightShuffledOrder.map((realIdx, visualIdx) => {
                    const p = currentQ.pairs[realIdx];
                    if (!p) return null;
                    const done = matchedPairs.includes(realIdx);
                    const sel = selRight === realIdx;
                    return (
                      <button
                        key={p.native + realIdx}
                        type="button"
                        disabled={done}
                        className={
                          "qzChoiceCard pair" +
                          (sel ? " selected" : "") +
                          (done ? " matched" : "") +
                          (sel && wrongFlash ? " wrong" : "")
                        }
                        onClick={() => handlePairSelect("right", visualIdx)}
                      >
                        <span className="qzKeyHint">{visualIdx + 5}</span>
                        <span className="qzChoiceText" dir="auto">
                          {p.native}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 2. MEANING */}
            {currentQ.type === "meaning" && (
              <div className="qzMeaningStage">
                <div className="qzPromptTokenCard">
                  <span dir="auto">{currentQ.word}</span>
                </div>

                <div className="qzOptionsStack" role="radiogroup">
                  {currentQ.options.map((opt, idx) => {
                    const active = pickedOption === opt;
                    const showCorrect =
                      verdict !== null && opt === currentQ.answer;
                    const showWrong =
                      verdict === false && active && opt !== currentQ.answer;
                    return (
                      <button
                        key={opt}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        disabled={verdict !== null}
                        className={
                          "qzChoiceCard" +
                          (active ? " selected" : "") +
                          (showCorrect ? " matched" : "") +
                          (showWrong ? " wrong" : "")
                        }
                        onClick={() => {
                          setPickedOption(opt);
                          speakPhrase(opt);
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

            {/* 3. LISTEN TILES */}
            {currentQ.type === "listen_tiles" && (
              <div className="qzListenStage">
                <div className="qzAudioControls">
                  <button
                    type="button"
                    aria-label="Play phrase at normal speed"
                    className="qzAudioPrimaryBtn"
                    onClick={() => speakPhrase(currentQ.audioText, 0.92)}
                  >
                    <Volume2 size={24} />
                    <span>Listen</span>
                  </button>
                  <button
                    type="button"
                    aria-label="Play phrase slowly"
                    className="qzAudioSlowPill"
                    onClick={() => speakPhrase(currentQ.audioText, 0.6)}
                  >
                    <span>0.6x Slow</span>
                  </button>
                </div>

                <div className="qzSentenceTray" aria-label="Assembled words">
                  {tileOrder.length === 0 ? (
                    <span className="qzTrayHint">
                      Tap words below in the order you hear them…
                    </span>
                  ) : (
                    tileOrder.map((bankIdx, pos) => (
                      <button
                        key={`${bankIdx}-${pos}`}
                        type="button"
                        disabled={verdict !== null}
                        className="qzWordChip placed"
                        onClick={() =>
                          setTileOrder((prev) =>
                            prev.filter((_, k) => k !== pos),
                          )
                        }
                      >
                        {currentQ.bank[bankIdx]}
                      </button>
                    ))
                  )}
                </div>

                <div className="qzWordPool" role="group" aria-label="Word bank">
                  {currentQ.bank.map((word, idx) => {
                    const used = tileOrder.includes(idx);
                    return (
                      <button
                        key={`${word}-${idx}`}
                        type="button"
                        disabled={used || verdict !== null}
                        className={"qzWordChip" + (used ? " ghost" : "")}
                        onClick={() => {
                          speakPhrase(word);
                          setTileOrder((prev) => [...prev, idx]);
                        }}
                      >
                        {word}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 4. FILL BLANK */}
            {currentQ.type === "fill_blank" && (
              <div className="qzClozeStage">
                <div className="qzAudioControls">
                  <button
                    type="button"
                    aria-label="Play sentence"
                    className="qzAudioPrimaryBtn"
                    onClick={() => speakPhrase(currentQ.audioText, 0.92)}
                  >
                    <Volume2 size={24} />
                    <span>Listen</span>
                  </button>
                  <button
                    type="button"
                    aria-label="Play sentence slowly"
                    className="qzAudioSlowPill"
                    onClick={() => speakPhrase(currentQ.audioText, 0.6)}
                  >
                    <span>0.6x Slow</span>
                  </button>
                </div>

                <div className="qzClozeCard">
                  <div className="qzClozeLine" dir="auto">
                    {currentQ.before && <span>{currentQ.before}</span>}
                    <input
                      aria-label="Missing word"
                      autoFocus
                      className="qzClozeInput"
                      dir="auto"
                      disabled={verdict !== null}
                      onChange={(e) => setBlankInput(e.target.value)}
                      placeholder="type word"
                      type="text"
                      value={blankInput}
                    />
                    {currentQ.after && <span>{currentQ.after}</span>}
                  </div>
                  <small className="qzClozeMeaning" dir="auto">
                    {currentQ.meaning}
                  </small>
                </div>

                {currentQ.accents.length > 0 && (
                  <div className="qzAccentsBar" aria-label="Special characters">
                    {currentQ.accents.map((ch) => (
                      <button
                        key={ch}
                        type="button"
                        disabled={verdict !== null}
                        className="qzAccentBtn"
                        onClick={() => setBlankInput((v) => v + ch)}
                      >
                        {ch}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* 5. TRANSLATE TILES — Official WordBank Component */}
            {currentQ.type === "translate_tiles" && (
              <div className="qzWordBankWrap">
                <div className="qzSkillEyebrow" style={{ marginBottom: 8 }}>
                  <span>{quizDef.title}</span>
                  <span>·</span>
                  <span>{currentQ.skill}</span>
                </div>
                <WordBank
                  answers={[currentQ.answerTokens.join(" ")]}
                  instruction={currentQ.prompt}
                  key={currentQ.id}
                  onCheck={(ok, answer) => {
                    recordVerdict(ok, false, answer);
                  }}
                  onContinue={() => advanceStep()}
                  onSkip={() => {
                    recordVerdict(false, true);
                    setStepIdx((i) => i + 1);
                  }}
                  prompt={currentQ.sourceText}
                  promptLang={nativeLang === 1 ? "ar" : undefined}
                  theme={dark ? "dark" : "light"}
                  words={currentQ.bank}
                />
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom Action & Verdict Dock (WordBank renders its own integrated dock) */}
      {currentQ.type !== "translate_tiles" && (
        <footer
          className={
            "qzBottomDock " +
            (verdict === null ? "idle" : verdict ? "ok" : "miss")
          }
        >
          {verdict === null ? (
            <div className="qzBottomInner">
              <button
                type="button"
                className="qzGhostBtn"
                onClick={skipCurrent}
              >
                Skip step
              </button>

              {currentQ.type !== "pairs" && (
                <button
                  type="button"
                  className="qzPrimaryAction"
                  disabled={!canCheck}
                  onClick={checkCurrent}
                >
                  Check Answer
                </button>
              )}
            </div>
          ) : (
            <div className="qzBottomInner" role="status" aria-live="polite">
              <div className="qzVerdictInfo">
                <span className="qzVerdictIcon">
                  {verdict ? <Check size={18} /> : <X size={18} />}
                </span>
                <div>
                  <strong>
                    {verdict
                      ? "Spot on!"
                      : attempts.at(-1)?.skipped
                        ? "Skipped · Correct answer"
                        : "Correct answer"}
                  </strong>
                  {!verdict && attempts.at(-1)?.response && (
                    <p>
                      <span>Your answer · </span>
                      <bdi>{attempts.at(-1)?.response}</bdi>
                    </p>
                  )}
                  <p dir="auto">
                    {currentQ.referenceTarget}{" "}
                    <span>— {currentQ.referenceNative}</span>
                  </p>
                </div>
              </div>

              <div className="qzVerdictRight">
                <button
                  type="button"
                  aria-label="Replay pronunciation"
                  className="qzIconCircle"
                  onClick={() => speakPhrase(currentQ.referenceTarget, 0.92)}
                >
                  <Volume2 size={16} />
                </button>
                <button
                  type="button"
                  className="qzPrimaryAction"
                  onClick={advanceStep}
                >
                  {stepIdx === total - 1 ? "View Results" : "Continue"}
                </button>
              </div>
            </div>
          )}
        </footer>
      )}
    </div>
  );
}
