import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, RotateCcw, Search, X } from "lucide-react";
import { routes as r } from "@/config/laravelRoutes";
import { getQuizRecord, QUIZ_CATALOG, type QuizCategory } from "./quizCatalog";

const CATEGORIES: QuizCategory[] = [
  "All",
  "Everyday",
  "Travel",
  "Career",
  "Social",
];

export interface QuizHubProps {
  lang: number;
}

export function QuizHub({ lang }: QuizHubProps) {
  const [query, setQuery] = useState("");

  const [category, setCategory] = useState<QuizCategory>("All");
  const records = useMemo(() => {
    const map = new Map<number, ReturnType<typeof getQuizRecord>>();
    for (const q of QUIZ_CATALOG) {
      map.set(q.id, getQuizRecord(lang, q.id));
    }
    return map;
  }, [lang]);

  const summary = useMemo(() => {
    let mastered = 0;
    let totalXp = 0;
    let accSum = 0;
    let attempted = 0;
    for (const q of QUIZ_CATALOG) {
      const rec = records.get(q.id);
      if (rec) {
        attempted++;
        totalXp += rec.xpEarned;
        accSum += rec.accuracy;
        if (rec.accuracy >= 80) mastered++;
      }
    }
    return {
      mastered,
      totalXp,
      avgAccuracy: attempted > 0 ? Math.round(accSum / attempted) : null,
    };
  }, [records]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return QUIZ_CATALOG.filter((item) => {
      if (category !== "All" && item.category !== category) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.difficulty.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [query, category]);

  return (
    <div className="qzHub">
      <header className="qzSimpleHeader">
        <h2>Assessments</h2>
        <div className="qzInlineStats">
          <span>
            <strong>{summary.mastered}</strong>/{QUIZ_CATALOG.length} mastered
          </span>
          {summary.avgAccuracy !== null && (
            <>
              <span>·</span>
              <span>
                <strong>{summary.avgAccuracy}%</strong> accuracy
              </span>
            </>
          )}
          <span>·</span>
          <span>
            <strong>{summary.totalXp}</strong> XP
          </span>
        </div>
      </header>

      <div className="qzSimpleControls">
        <div className="assessmentSearch">
          <Search size={19} aria-hidden />
          <input
            aria-label="Search assessments"
            autoComplete="off"
            placeholder="Search assessments…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {query && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setQuery("")}
            >
              <X size={16} />
            </button>
          )}
        </div>
        <div
          role="group"
          aria-label="Assessment categories"
          className="assessmentFilters"
        >
          {CATEGORIES.map((cat) => (
            <button
              type="button"
              key={cat}
              aria-pressed={cat === category}
              onClick={() => setCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="qzEmptyState" role="status">
          <p className="qzEmptyTitle">No matching assessments</p>
          <button
            type="button"
            className="qzGhostBtn"
            onClick={() => {
              setQuery("");
              setCategory("All");
            }}
          >
            <RotateCcw size={14} /> Reset filters
          </button>
        </div>
      ) : (
        <div className="qzSimpleGrid">
          {filtered.map((item, idx) => {
            const Icon = item.icon;
            const rec = records.get(item.id);
            const isMastered = (rec?.accuracy ?? 0) >= 80;

            return (
              <Link
                key={item.id}
                data-topic={idx % 6}
                className="qzSimpleCard"
                to={r.quiz(item.id)}
              >
                <div className="qzSimpleCardTop">
                  <span className="qzSimpleIcon">
                    <Icon size={18} />
                  </span>
                  <span className="qzSimpleMeta">
                    {item.difficulty} · {item.estimatedMinutes} min
                  </span>
                  {rec && (
                    <span
                      className={
                        "qzSimpleScore" + (isMastered ? " mastered" : "")
                      }
                    >
                      {isMastered && <CheckCircle2 size={13} />}
                      {rec.accuracy}%
                    </span>
                  )}
                </div>

                <h3>{item.title}</h3>
                <p>{item.description}</p>

                <span className="qzSimpleAction">
                  {rec ? "Practice again" : "Start"}
                  <ArrowRight size={14} />
                </span>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
