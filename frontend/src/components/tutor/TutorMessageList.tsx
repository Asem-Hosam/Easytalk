import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Volume2, Languages, Sparkles, ChevronDown } from "lucide-react";
import { TutorAvatar } from "./TutorAvatar";

export interface TutorMessage {
  id: string;
  text: string;
  user?: boolean;
  translation?: string;
  feedback?: string;
  correction?: string;
}

export interface TutorMessageListProps {
  messages: TutorMessage[];
  playingId: string | null;
  userAvatarUrl?: string;
  onPlay: (id: string, text: string, rate?: number) => void;
}

export function TutorMessageList({
  messages,
  playingId,
  userAvatarUrl,
  onPlay,
}: TutorMessageListProps) {
  const reduced = useReducedMotion();
  const [hiddenTranslations, setHiddenTranslations] = useState<
    Record<string, boolean>
  >({});
  const [openFeedback, setOpenFeedback] = useState<Record<string, boolean>>({});

  const toggleTranslation = (id: string) =>
    setHiddenTranslations((p) => ({ ...p, [id]: !p[id] }));
  const toggleFeedback = (id: string) =>
    setOpenFeedback((p) => ({ ...p, [id]: !p[id] }));

  return (
    <div className="tutorStream" role="log" aria-live="polite">
      <AnimatePresence initial={false}>
        {messages.map((m) => {
          const isPlaying = playingId === m.id;
          const showTrans = Boolean(m.translation) && !hiddenTranslations[m.id];
          const showFeedback = !!openFeedback[m.id];

          return (
            <motion.div
              key={m.id}
              layout={reduced ? false : "position"}
              initial={
                reduced
                  ? { opacity: 1 }
                  : {
                      opacity: 0,
                      y: 16,
                      x: m.user ? 14 : -12,
                      scale: 0.96,
                    }
              }
              animate={{ opacity: 1, y: 0, x: 0, scale: 1 }}
              exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
              transition={
                reduced
                  ? { duration: 0.15 }
                  : {
                      type: "spring",
                      stiffness: 360,
                      damping: 28,
                      mass: 0.7,
                    }
              }
              className={"tutorMsgRow " + (m.user ? "user" : "assistant")}
            >
            {!m.user && (
              <div className="tutorMsgAvatar">
                <TutorAvatar
                  size="sm"
                  state={isPlaying ? "speaking" : "idle"}
                />
              </div>
            )}

            <div className={"tutorBubble " + (m.user ? "user" : "assistant")}>
              <p className="tutorBubbleText" dir="auto">
                {m.text || (!m.user ? "…" : "")}
              </p>

              <div className="tutorBubbleActions">
                <button
                  type="button"
                  className={"tutorMiniBtn" + (isPlaying ? " active" : "")}
                  onClick={() => onPlay(m.id, m.text, 0.94)}
                  aria-label="Listen"
                  title="Listen"
                >
                  <Volume2 size={14} />
                </button>
                {!m.user && (
                  <button
                    type="button"
                    className="tutorMiniBtn"
                    onClick={() => onPlay(m.id, m.text, 0.65)}
                    aria-label="Listen slowly"
                    title="Listen slowly (0.65x)"
                  >
                    <span>0.6x</span>
                  </button>
                )}
                {m.translation && (
                  <button
                    type="button"
                    className={"tutorMiniBtn" + (showTrans ? " active" : "")}
                    onClick={() => toggleTranslation(m.id)}
                    aria-expanded={showTrans}
                    aria-label="Translate"
                    title="Translate"
                  >
                    <Languages size={14} />
                  </button>
                )}
                {m.feedback && (
                  <button
                    type="button"
                    className={
                      "tutorMiniBtn feedback" + (showFeedback ? " active" : "")
                    }
                    onClick={() => toggleFeedback(m.id)}
                    aria-expanded={showFeedback}
                    aria-label="Grammar & phrasing feedback"
                    title="Phrasing feedback"
                  >
                    <Sparkles size={13} />
                    <span>Tip</span>
                    <ChevronDown
                      size={12}
                      style={{
                        transform: showFeedback ? "rotate(180deg)" : undefined,
                        transition: "transform 180ms ease",
                      }}
                    />
                  </button>
                )}
              </div>

              <AnimatePresence initial={false}>
                {showTrans && m.translation && (
                  <motion.div
                    initial={reduced ? false : { opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.2, ease: "easeOut" }}
                    className="tutorInlineDrawer overflow-hidden"
                    dir="auto"
                  >
                    {m.translation}
                  </motion.div>
                )}
              </AnimatePresence>

              <AnimatePresence initial={false}>
                {showFeedback && m.feedback && (
                  <motion.div
                    initial={reduced ? false : { opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.2, ease: "easeOut" }}
                    className="tutorFeedbackDrawer overflow-hidden"
                    dir="auto"
                  >
                    <p>{m.feedback}</p>
                    {m.correction && (
                      <div className="tutorCorrectionLine">
                        <span>Natural phrasing:</span>{" "}
                        <strong dir="auto">{m.correction}</strong>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {m.user && userAvatarUrl && (
              <div className="tutorMsgAvatar">
                <img
                  src={userAvatarUrl}
                  alt="You"
                  className="size-8 rounded-full object-cover border border-[var(--t-border)]"
                />
              </div>
            )}
          </motion.div>
        );
      })}
      </AnimatePresence>
    </div>
  );
}
