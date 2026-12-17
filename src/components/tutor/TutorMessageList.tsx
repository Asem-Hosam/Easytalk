import { useState } from "react";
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
  onPlay: (id: string, text: string, rate?: number) => void;
}

export function TutorMessageList({
  messages,
  playingId,
  onPlay,
}: TutorMessageListProps) {
  const [openTranslations, setOpenTranslations] = useState<
    Record<string, boolean>
  >({});
  const [openFeedback, setOpenFeedback] = useState<Record<string, boolean>>({});

  const toggleTranslation = (id: string) =>
    setOpenTranslations((p) => ({ ...p, [id]: !p[id] }));
  const toggleFeedback = (id: string) =>
    setOpenFeedback((p) => ({ ...p, [id]: !p[id] }));

  return (
    <div className="tutorStream" role="log" aria-live="polite">
      {messages.map((m) => {
        const isPlaying = playingId === m.id;
        const showTrans = !!openTranslations[m.id];
        const showFeedback = !!openFeedback[m.id];

        return (
          <div
            key={m.id}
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
                {m.text}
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

              {showTrans && m.translation && (
                <div className="tutorInlineDrawer" dir="auto">
                  {m.translation}
                </div>
              )}

              {showFeedback && m.feedback && (
                <div className="tutorFeedbackDrawer" dir="auto">
                  <p>{m.feedback}</p>
                  {m.correction && (
                    <div className="tutorCorrectionLine">
                      <span>Natural phrasing:</span>{" "}
                      <strong dir="auto">{m.correction}</strong>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
