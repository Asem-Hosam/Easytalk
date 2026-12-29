import { useState, type KeyboardEvent } from "react";
import { Mic, Square, Send, Lightbulb, Loader2 } from "lucide-react";
import { AIVoiceVisualizer } from "@/components/ui/interactive-ai-voice-assistant-audio-visualizer";

export interface TutorInputProps {
  input: string;
  onChange: (value: string) => void;
  onSend: (value: string) => void;
  state: "idle" | "listening" | "processing" | "speaking" | "error";
  micStatus: string;
  transcript: string;
  recSeconds: number;
  error: string;
  suggestion: string;
  onToggleMic: () => void;
}

export function TutorInput({
  input,
  onChange,
  onSend,
  state,
  micStatus,
  transcript,
  recSeconds,
  error,
  suggestion,
  onToggleMic,
}: TutorInputProps) {
  const [hintOpen, setHintOpen] = useState(false);
  const isListening = state === "listening";
  const isBusy = state === "processing";

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !isListening && !isBusy && input.trim()) {
      e.preventDefault();
      onSend(input);
    }
  };

  return (
    <div className="tutorInputDock">
      {isListening && (
        <div className="tutorListenStrip" role="status" aria-live="polite">
          <AIVoiceVisualizer size="sm" bars={7} state="listening" />
          <div className="tutorListenStripText">
            <strong>
              Listening · {Math.floor(recSeconds / 60)}:
              {String(recSeconds % 60).padStart(2, "0")}
            </strong>
            <span dir="auto">{transcript || "Speak naturally…"}</span>
          </div>
          <button type="button" className="tutorStopChip" onClick={onToggleMic}>
            Stop
          </button>
        </div>
      )}

      {micStatus && <small role="status">{micStatus}</small>}
      {error && (
        <p className="tutorErrorLine" role="alert">
          {error}
        </p>
      )}

      {hintOpen && suggestion && !isListening && (
        <div className="tutorHintRow">
          <button
            type="button"
            className="tutorHintChip"
            dir="auto"
            onClick={() => {
              onChange(suggestion);
              setHintOpen(false);
            }}
          >
            {suggestion}
          </button>
        </div>
      )}

      <div
        className={
          "tutorComposer2D" +
          (isListening ? " recording" : "") +
          (isBusy ? " busy" : "")
        }
      >
        <input
          aria-label="Message AI Tutor"
          autoComplete="off"
          className="tutorComposerInput"
          dir="auto"
          readOnly={isListening}
          disabled={isBusy}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={
            isBusy
              ? micStatus || "Thinking…"
              : isListening
                ? "Listening to your voice…"
                : "Reply in your target language, or tap the mic…"
          }
          type="text"
          value={input}
        />

        <div className="tutorComposerActions">
          <button
            type="button"
            className={"tutor2dIconBtn" + (hintOpen ? " active" : "")}
            disabled={isBusy}
            onClick={() => setHintOpen(!hintOpen)}
            aria-label="Suggested reply"
            title="Suggested reply"
          >
            <Lightbulb size={17} />
          </button>

          <button
            type="button"
            className={"tutor2dMicBtn" + (isListening ? " listening" : "")}
            disabled={isBusy}
            onClick={onToggleMic}
            aria-label={isListening ? "Stop dictation" : "Tap to speak"}
            title={isListening ? "Stop dictation" : "Speak"}
          >
            {isListening ? <Square size={15} /> : <Mic size={17} />}
          </button>

          <button
            type="button"
            className="tutor2dSendBtn"
            disabled={isBusy || !input.trim() || isListening}
            onClick={() => onSend(input)}
            aria-label="Send message"
            title="Send"
          >
            {isBusy ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Send size={15} />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
