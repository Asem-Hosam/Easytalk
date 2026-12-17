import { RollingNumber } from "@/components/ui/rolling-number";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Check,
  Clock,
  Flame,
  RotateCcw,
  Minus,
  Volume2,
  X,
  Zap,
} from "lucide-react";
import { routes as r } from "@/config/laravelRoutes";
import type {
  QuizDefinition,
  QuizSkill,
  RichQuizQuestion,
} from "./quizCatalog";

export interface QuestionAttempt {
  question: RichQuizQuestion;
  correct: boolean;
  skipped?: boolean;
  response?: string;
}

export interface QuizResultsProps {
  quiz: QuizDefinition;
  attempts: QuestionAttempt[];
  timeSec: number;
  bestStreak: number;
  xpEarned: number;
  onRetryAll: () => void;
  onRetryMissed: () => void;
  onPlayAudio: (text: string) => void;
}

function formatDuration(sec: number) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function QuizResults({
  quiz,
  attempts,
  timeSec,
  bestStreak,
  xpEarned,
  onRetryAll,
  onRetryMissed,
  onPlayAudio,
}: QuizResultsProps) {
  const total = Math.max(1, attempts.length);
  const correctCount = attempts.filter((a) => a.correct).length;
  const missedCount = attempts.length - correctCount;
  const accuracy = Math.round((correctCount / total) * 100);

  const skillStats = attempts.reduce<
    Record<QuizSkill, { ok: number; count: number }>
  >(
    (acc, item) => {
      const sk = item.question.skill;
      acc[sk].count += 1;
      if (item.correct) acc[sk].ok += 1;
      return acc;
    },
    {
      Listening: { ok: 0, count: 0 },
      Vocabulary: { ok: 0, count: 0 },
      Grammar: { ok: 0, count: 0 },
      Phrasing: { ok: 0, count: 0 },
    },
  );

  const activeSkills = (Object.keys(skillStats) as QuizSkill[]).filter(
    (k) => skillStats[k].count > 0,
  );

  const skipped = attempts.filter((a) => a.skipped).length;
  const wrong = missedCount - skipped;
  const headline =
    skipped === total
      ? "Ready when you are"
      : accuracy === 100
        ? "Perfect score!"
        : accuracy >= 80
          ? "Great work!"
          : correctCount
            ? "Keep building your skills"
            : "Let’s review together";
  return (
    <div className="qzResultsWrap">
      <div className="qzResultsTopNav">
        <Link className="qzBackLink" to={r.quizzes}>
          <ArrowLeft size={16} />
          <span>All Assessments</span>
        </Link>
      </div>

      <section className="qzResultsHero" aria-label="Assessment results">
        <div className="qzResultsHeroInner">
          <div className="qzResultsTitleGroup">
            <div
              className="scoreDial"
              style={{
                background: `conic-gradient(var(--primary) ${accuracy}%, var(--muted) 0)`,
              }}
            >
              <div>
                <strong>
                  <RollingNumber value={accuracy} />%
                </strong>
                <small>Accuracy</small>
              </div>
            </div>
            <div>
              <span className="qzEyebrow">{quiz.title} · Results</span>
              <h2>{headline}</h2>
              <p>
                {skipped === total ? (
                  "You skipped every question. Try the quiz again at your own pace."
                ) : (
                  <>
                    <strong>
                      {correctCount} of {total}
                    </strong>{" "}
                    correct · {wrong} incorrect · {skipped} skipped
                  </>
                )}
              </p>
            </div>
          </div>
          <div className="qzResultsStatsGrid">
            <div className="qzStatBox">
              <span>XP Earned</span>
              <strong className="qzAccentVal">
                <Zap size={15} />
                <span>
                  +<RollingNumber value={xpEarned} />
                </span>
              </strong>
            </div>
            <div className="qzStatBox">
              <span>Time</span>
              <strong>
                <Clock size={14} />
                {formatDuration(timeSec)}
              </strong>
            </div>
            <div className="qzStatBox">
              <span>Best Streak</span>
              <strong>
                <Flame size={15} />
                {bestStreak}x
              </strong>
            </div>
          </div>

          {activeSkills.length > 0 && (
            <div className="qzSkillBreakdown">
              {activeSkills.map((sk) => {
                const { ok, count } = skillStats[sk];
                const pct = Math.round((ok / count) * 100);
                return (
                  <div key={sk} className="qzSkillBarItem">
                    <div className="qzSkillBarLabel">
                      <span>{sk}</span>
                      <strong>{pct}%</strong>
                    </div>
                    <div className="qzSkillBarTrack">
                      <div
                        className="qzSkillBarFill"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="qzResultsActions">
            {missedCount > 0 && missedCount < total && (
              <button className="btn" onClick={onRetryMissed}>
                <RotateCcw size={16} /> Review {missedCount} missed
              </button>
            )}
            <button
              className={
                missedCount > 0 && missedCount < total
                  ? "btn secondaryBtn"
                  : "btn"
              }
              onClick={onRetryAll}
            >
              <RotateCcw size={16} /> Retake full quiz
            </button>
          </div>
        </div>
      </section>
      <section className="qzBreakdownCard">
        <div className="qzBreakdownInner">
          <h3>Answer review</h3>
          <div className="qzBreakdownList">
            {attempts.map((item, idx) => (
              <div key={item.question.id + idx} className="qzBreakdownRow">
                <span
                  className={
                    "qzBreakdownStatus " +
                    (item.skipped ? "skip" : item.correct ? "ok" : "miss")
                  }
                  aria-hidden="true"
                >
                  {item.skipped ? (
                    <Minus size={14} />
                  ) : item.correct ? (
                    <Check size={14} />
                  ) : (
                    <X size={14} />
                  )}
                </span>

                <div className="qzBreakdownCopy">
                  <div className="qzBreakdownMeta">
                    <span>Step {idx + 1}</span>
                    <span>·</span>
                    <span>{item.question.skill}</span> ·{" "}
                    <span>
                      {item.skipped
                        ? "Skipped"
                        : item.correct
                          ? "Correct"
                          : "Incorrect"}
                    </span>
                  </div>
                  {!item.correct && item.response && (
                    <small>
                      Your answer ·{" "}
                      <bdi className="qzResponse">{item.response}</bdi>
                    </small>
                  )}
                  {item.question.type === "pairs" ? (
                    item.question.pairs.map((pair) => (
                      <div key={pair.target}>
                        <strong>{pair.target}</strong> ·{" "}
                        <bdi>{pair.native}</bdi>
                      </div>
                    ))
                  ) : (
                    <>
                      <strong dir="auto">
                        {item.question.type === "fill_blank" && !item.correct
                          ? item.question.answer
                          : item.question.referenceTarget}
                      </strong>
                      {item.question.type === "fill_blank" && !item.correct && (
                        <small>{item.question.referenceTarget}</small>
                      )}
                      <small dir="auto">{item.question.referenceNative}</small>
                    </>
                  )}
                </div>

                <button
                  type="button"
                  className="qzIconCircle"
                  aria-label="Listen to pronunciation"
                  onClick={() => onPlayAudio(item.question.referenceTarget)}
                >
                  <Volume2 size={15} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
