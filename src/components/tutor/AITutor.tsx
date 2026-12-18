import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { createDictation, type Recording } from "@/lib/dictation";
import { api, backend } from "@/config/laravelRoutes";
import { locales, names, topics } from "@/data";
import { getScenarioDialogue } from "./scenarios";
import { TutorHeader, TutorSkills } from "./TutorHeader";
import { TutorEmptyState } from "./TutorEmptyState";
import { TutorMessageList, type TutorMessage } from "./TutorMessageList";
import { TutorVoiceMode } from "./TutorVoiceMode";
import { TutorInput } from "./TutorInput";
import { TutorChatsSheet, type TutorChatSession } from "./TutorChatsSheet";

export interface AITutorProps {
  lang: number;
  nativeLang: number;
  onSelectLang: (lang: number) => void;
  onSelectNative: (nativeLang: number) => void;
  onRecordMinutes: (lang: number, seconds: number) => void;
  streak: number;
  dark: boolean;
  onToggleDark: () => void;
}

import { playPronunciation, stopPronunciation } from "@/lib/pronunciation";

export function AITutor({
  lang,
  nativeLang,
  onSelectLang,
  onSelectNative,
  onRecordMinutes,
  streak,
  dark,
  onToggleDark,
}: AITutorProps) {
  const topicParam = new URLSearchParams(location.search).get("topic");
  const initialTopic =
    topicParam !== null
      ? Number(topicParam) || 0
      : Number(localStorage.getItem("tutorLastSkill")) || 3;
  const [scenarioId, setScenarioId] = useState(initialTopic);
  const [mode, setMode] = useState<"voice" | "chat">("chat");
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [chatsOpen, setChatsOpen] = useState(false);

  const [chats, setChats] = useState<TutorChatSession[]>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("tutorChatsV1") || "[]");
      if (Array.isArray(saved) && saved.length > 0) return saved;
    } catch {
      // ignore parse errors
    }
    return [
      {
        id: `chat-${Date.now()}`,
        title: topics[initialTopic] ?? "Free Conversation",
        scenarioId: initialTopic,
        lang,
        messages: [],
        updatedAt: Date.now(),
      },
    ];
  });
  const [activeChatId, setActiveChatId] = useState<string>(() => {
    const savedId = localStorage.getItem("tutorActiveChatId");
    if (savedId && chats.some((c) => c.id === savedId)) return savedId;
    return chats[0]?.id ?? `chat-${Date.now()}`;
  });
  const [messages, setMessages] = useState<TutorMessage[]>(
    () => chats.find((c) => c.id === activeChatId)?.messages ?? [],
  );
  const [input, setInput] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [recSeconds, setRecSeconds] = useState(0);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const conversation = useRef(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const reduced = useReducedMotion();
  const scrollRef = useRef<HTMLDivElement>(null);

  const [dictation] = useState(createDictation);
  const recording = useRef<Recording | null>(null);
  const [transcript, setTranscript] = useState("");
  const [micStatus, setMicStatus] = useState("");
  const { script, translation, scenario } = getScenarioDialogue(
    scenarioId,
    lang,
    nativeLang,
  );
  const turnIdx = messages.length % 6;
  const suggestedReply = script[turnIdx + 1] ?? script[1];

  useEffect(() => {
    try {
      localStorage.setItem("tutorChatsV1", JSON.stringify(chats));
      localStorage.setItem("tutorActiveChatId", activeChatId);
    } catch {
      // ignore storage quota
    }
  }, [chats, activeChatId]);

  useEffect(() => {
    setChats((prev) =>
      prev.map((c) => {
        if (c.id !== activeChatId) return c;
        const firstUser = messages.find((m) => m.user)?.text;
        const title = firstUser
          ? firstUser.slice(0, 36)
          : topics[scenarioId] ?? "Free Conversation";
        return {
          ...c,
          title,
          scenarioId,
          lang,
          messages,
          updatedAt: messages.length > 0 ? Date.now() : c.updatedAt,
        };
      }),
    );
  }, [messages, scenarioId, lang, activeChatId]);

  function handleNewChat() {
    conversation.current++;
    stopPronunciation();
    const id = `chat-${Date.now()}`;
    const fresh: TutorChatSession = {
      id,
      title: topics[scenarioId] ?? "New Chat",
      scenarioId,
      lang,
      messages: [],
      updatedAt: Date.now(),
    };
    setChats((prev) => [fresh, ...prev]);
    setActiveChatId(id);
    setMessages([]);
    setInput("");
    setError("");
    setChatsOpen(false);
  }

  function handleSelectChat(id: string) {
    const found = chats.find((c) => c.id === id);
    if (!found) return;
    conversation.current++;
    stopPronunciation();
    setActiveChatId(found.id);
    setScenarioId(found.scenarioId);
    setMessages(found.messages);
    setInput("");
    setError("");
    setChatsOpen(false);
  }

  function handleDeleteChat(id: string) {
    const remaining = chats.filter((c) => c.id !== id);
    if (remaining.length === 0) {
      const freshId = `chat-${Date.now()}`;
      const fresh: TutorChatSession = {
        id: freshId,
        title: topics[scenarioId] ?? "Free Conversation",
        scenarioId,
        lang,
        messages: [],
        updatedAt: Date.now(),
      };
      setChats([fresh]);
      setActiveChatId(freshId);
      setMessages([]);
      return;
    }
    setChats(remaining);
    if (id === activeChatId) {
      const nextChat = remaining[0];
      setActiveChatId(nextChat.id);
      setScenarioId(nextChat.scenarioId);
      setMessages(nextChat.messages);
    }
  }

  useEffect(() => {
    return () => {
      conversation.current++;
      recording.current?.cancel();
      dictation.release();
      stopPronunciation();
    };
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages.length]);

  useEffect(() => {
    if (!isRecording) {
      setRecSeconds(0);
      return;
    }
    const timer = window.setInterval(() => setRecSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(timer);
  }, [isRecording]);

  function handlePlay(id: string, text: string, rate = 0.94) {
    setPlayingId(id);
    playPronunciation(text, lang, rate, () => setPlayingId(null), "tutor");
  }

  async function sendMessage(raw: string) {
    const value = raw.trim();
    if (!value || busy || recording.current) return;
    const version = conversation.current;
    setBusy(true);
    setError("");

    const expected = script[turnIdx + 1] ?? script[1];
    const isClose =
      value.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "") ===
      expected.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");

    const userMsg: TutorMessage = {
      id: `u-${Date.now()}`,
      user: true,
      text: value,
      feedback: isClose
        ? "Great phrasing — that sounds very natural."
        : "Your meaning is clear. Here’s an even more natural way to say it:",
      correction: isClose ? undefined : expected,
    };

    try {
      const replyData = backend
        ? await api<{ text: string; translation?: string }>("/chat", {
            messages,
            message: value,
            language: locales[lang],
            topic: topics[scenarioId % 3] ?? scenario.title,
          })
        : await new Promise<{ text: string; translation?: string }>((res) =>
            window.setTimeout(
              () =>
                res({
                  text: script[(turnIdx + 2) % 6],
                  translation: translation[(turnIdx + 2) % 6],
                }),
              450,
            ),
          );

      if (version !== conversation.current) return;
      const aiMsg: TutorMessage = {
        id: `a-${Date.now()}`,
        text: replyData.text,
        translation: replyData.translation,
      };

      setMessages((prev) => [...prev, userMsg, aiMsg]);
      setInput("");

      if (autoSpeak) {
        handlePlay(aiMsg.id, aiMsg.text, 0.94);
      }
    } catch (e) {
      if (version === conversation.current) setError(String(e));
    } finally {
      if (version === conversation.current) setBusy(false);
    }
  }

  function toggleMic() {
    if (recording.current) {
      recording.current.stop();
      return;
    }
    if (busy) return;
    stopPronunciation();
    setPlayingId(null);
    setError("");
    setTranscript("");
    const draft = input.trimEnd();
    const combine = (text: string) => [draft, text].filter(Boolean).join(" ");

    setMicStatus("Opening microphone…");
    const finish = () => {
      recording.current = null;
      setIsRecording(false);
      setMicStatus("");
    };
    recording.current = dictation.start({
      locale: locales[lang],
      listening() {
        setIsRecording(true);
        setMicStatus("");
      },
      partial(text) {
        setTranscript(text);
        if (mode === "chat") setInput(combine(text));
      },
      status(message) {
        setMicStatus(message);
        setIsRecording(false);
      },
      error(message) {
        finish();
        setError(message);
      },
      done(text, seconds) {
        finish();
        setTranscript(text);
        onRecordMinutes(lang, Math.max(1, Math.round(seconds)));
        if (mode === "voice") void sendMessage(text);
        else setInput(combine(text));
      },
    });
  }

  function cancelRecording() {
    recording.current?.cancel();
    recording.current = null;
    setIsRecording(false);
    setMicStatus("");
    setTranscript("");
  }
  function switchMode(next: "voice" | "chat") {
    if (next === mode) return;
    cancelRecording();
    setMode(next);
  }

  function handleSelectScenario(id: number) {
    cancelRecording();
    conversation.current++;
    setBusy(false);
    setScenarioId(id);
    localStorage.setItem("tutorLastSkill", String(id));
    setMessages([]);
    setInput("");
    setError("");
    stopPronunciation();
    setPlayingId(null);
  }

  const tutorState: "idle" | "listening" | "processing" | "speaking" | "error" =
    isRecording
      ? "listening"
      : busy || micStatus
        ? "processing"
        : playingId
          ? "speaking"
          : error
            ? "error"
            : "idle";

  const languageName = names[lang]?.split(" ")[0] ?? "English";
  const lastAiMessage = [...messages].reverse().find((m) => !m.user);

  const skills = (
    <TutorSkills scenario={scenario} onSelectScenario={handleSelectScenario} />
  );
  return (
    <section
      className={"tutorShell " + (dark ? "tutorDark" : "tutorLight")}
      aria-label="AI Language Tutor"
    >
      <TutorHeader
        mode={mode}
        onModeChange={switchMode}
        autoSpeak={autoSpeak}
        onToggleAutoSpeak={() => setAutoSpeak(!autoSpeak)}
        lang={lang}
        onSelectLang={onSelectLang}
        nativeLang={nativeLang}
        onSelectNative={onSelectNative}
        dark={dark}
        onToggleDark={onToggleDark}
        streak={streak}
        onOpenChats={() => setChatsOpen(true)}
        chatsCount={chats.length}
      />

      <AnimatePresence mode="wait">
        {mode === "voice" ? (
          <motion.div
            key="voice-mode"
            className="tutorModePane"
            initial={reduced ? { opacity: 1 } : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
          >
            <TutorVoiceMode
              skills={skills}
              scenario={scenario}
              languageName={languageName}
              lastAiMessage={lastAiMessage}
              state={tutorState}
              transcript={transcript}
              micStatus={micStatus}
              recSeconds={recSeconds}
              error={error}
              onToggleMic={toggleMic}
              onSwitchToChat={() => switchMode("chat")}
              onReplay={(text, rate) => handlePlay("voice-replay", text, rate)}
            />
          </motion.div>
        ) : (
          <motion.div
            key="chat-mode"
            className="tutorModePane"
            initial={reduced ? { opacity: 1 } : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
          >
            <div ref={scrollRef} className="tutorCanvas">
              <div className="tutorContainer">
                {messages.length === 0 ? (
                  <TutorEmptyState
                    state={tutorState}
                    scenario={scenario}
                    languageName={languageName}
                  />
                ) : (
                  <TutorMessageList
                    messages={messages}
                    playingId={playingId}
                    onPlay={handlePlay}
                  />
                )}
              </div>
            </div>

            <motion.div
              className="tutorBottomWrap"
              initial={reduced ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: reduced ? 0 : 0.12, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="tutorContainer">
                {skills}
                <TutorInput
                  input={input}
                  onChange={setInput}
                  onSend={sendMessage}
                  state={tutorState}
                  transcript={transcript}
                  micStatus={micStatus}
                  recSeconds={recSeconds}
                  error={error}
                  suggestion={suggestedReply}
                  onToggleMic={toggleMic}
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <TutorChatsSheet
        open={chatsOpen}
        onClose={() => setChatsOpen(false)}
        chats={chats}
        activeChatId={activeChatId}
        onSelectChat={handleSelectChat}
        onNewChat={handleNewChat}
        onDeleteChat={handleDeleteChat}
      />
    </section>
  );
}
