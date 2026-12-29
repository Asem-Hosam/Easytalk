import { useState } from "react";
import { Mic, PhoneOff, Keyboard, Languages, Volume2 } from "lucide-react";
import { AIVoiceVisualizer } from "@/components/ui/interactive-ai-voice-assistant-audio-visualizer";
import { TutorAvatar } from "./TutorAvatar";
import type { TutorMessage } from "./TutorMessageList";
import type { TutorScenario } from "./scenarios";

export interface TutorVoiceModeProps {
  skills: React.ReactNode;
  scenario: TutorScenario;
  languageName: string;
  lastAiMessage?: TutorMessage;
  state: "idle" | "listening" | "processing" | "speaking" | "error";
  micStatus: string;
  transcript: string;
  inCall: boolean;
  audioLevel?: number;
  error: string;
  onToggleMic: () => void;
  onSwitchToChat: () => void;
  onReplay: (text: string, rate?: number) => void;
}

export function TutorVoiceMode({
  skills,
  scenario,
  languageName,
  lastAiMessage,
  state,
  micStatus,
  transcript,
  inCall,
  audioLevel,
  error,
  onToggleMic,
  onSwitchToChat,
  onReplay,
}: TutorVoiceModeProps) {
  const [showTrans, setShowTrans] = useState(false);

  const visState =
    state === "listening"
      ? "listening"
      : state === "processing"
        ? "thinking"
        : state === "speaking"
          ? "speaking"
          : "idle";

  const statusText =
    state === "listening"
      ? "Listening · Pause for a reply"
      : state === "processing"
        ? micStatus || "Thinking…"
        : state === "speaking"
          ? `${scenario.role} is speaking…`
          : state === "error"
            ? error || "Couldn’t hear you — try again"
            : inCall ? "Your turn…" : "Tap once to start a conversation";

  return (
    <div className="tutorVoiceStage">
      <div className="tutorVoiceCenter">
        <div className="tutorVoiceHaloStage">
          <TutorAvatar size="xl" state={state} level={audioLevel} />
          {state !== "idle" && state !== "error" && (
            <div className="tutorVoiceWave">
              <AIVoiceVisualizer
                size="md"
                bars={9}
                state={visState}
                level={audioLevel && audioLevel > 0 ? audioLevel : undefined}
              />
            </div>
          )}
        </div>

        {lastAiMessage ? (
          <div className="tutorVoiceCard">
            <p className="tutorVoiceSentence" dir="auto">
              {lastAiMessage.text}
            </p>
            <div className="tutorVoiceCardActions">
              <button
                type="button"
                className="tutorMiniBtn"
                onClick={() => onReplay(lastAiMessage.text, 0.94)}
                aria-label="Replay"
              >
                <Volume2 size={14} />
              </button>
              <button
                type="button"
                className="tutorMiniBtn"
                onClick={() => onReplay(lastAiMessage.text, 0.65)}
                aria-label="Replay slowly"
              >
                <span>0.6x</span>
              </button>
              {lastAiMessage.translation && (
                <button
                  type="button"
                  className={"tutorMiniBtn" + (showTrans ? " active" : "")}
                  onClick={() => setShowTrans(!showTrans)}
                  aria-label="Toggle translation"
                >
                  <Languages size={14} />
                </button>
              )}
            </div>
            {showTrans && lastAiMessage.translation && (
              <p className="tutorVoiceTrans" dir="auto">
                {lastAiMessage.translation}
              </p>
            )}
          </div>
        ) : (
          <p className="tutorVoiceIntro">{scenario.intro(languageName)}</p>
        )}

        {transcript && (
          <p className="tutorVoiceTranscript" dir="auto">
            “{transcript}”
          </p>
        )}
      </div>

      <div className="tutorVoiceDock">
        {skills}
        <span
          className={"tutorVoiceStatus" + (state === "error" ? " error" : "")}
          role="status"
          aria-live="polite"
        >
          {statusText}
        </span>
        <div className="tutorVoiceDockRow">
          <div className="tutorDockSpacer" />
          <button
            type="button"
            disabled={!inCall && state === "processing"}
            className={"tutorMicMain " + (inCall ? "inCall" : state)}
            onClick={onToggleMic}
            aria-label={inCall ? "End conversation" : "Start speaking"}
            title={inCall ? "End conversation" : "Start speaking"}
          >
            {inCall ? <PhoneOff size={23} /> : <Mic size={26} />}
          </button>
          <button
            type="button"
            className="tutorDockSecondary"
            onClick={onSwitchToChat}
            aria-label="Switch to keyboard chat"
            title="Type instead"
          >
            <Keyboard size={20} />
          </button>
        </div>
      </div>
    </div>
  );
}
