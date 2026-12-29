import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { createDictation, type Recording } from "@/lib/dictation";
import {
  apiDeleteTutorChat,
  apiFetchTutorChats,
  apiUpsertTutorChat,
  getAuthToken,
} from "@/config/laravelRoutes";
import { streamOllamaChat } from "@/lib/ollamaTutor";
import { createTutorSpeaker, startVoiceCapture } from "@/lib/voicePipeline";
import { levels, locales, names, topics } from "@/data";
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
  avatarUrl?: string;
}

export function AITutor({
  lang,
  nativeLang,
  onSelectLang,
  onSelectNative,
  onRecordMinutes,
  streak,
  dark,
  onToggleDark,
  avatarUrl,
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
  const [inCall, setInCall] = useState(false);
  const [recSeconds, setRecSeconds] = useState(0);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const conversation = useRef(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const reduced = useReducedMotion();
  const scrollRef = useRef<HTMLDivElement>(null);

  const [dictation] = useState(createDictation);
  const recording = useRef<Recording | null>(null);
  const streamAbort = useRef<AbortController | null>(null);
  const [audioLevel, setAudioLevel] = useState(0);
  const [isAiSpeaking, setIsAiSpeaking] = useState(false);
  const speakerRef = useRef<ReturnType<typeof createTutorSpeaker> | null>(null);
  if (!speakerRef.current) {
    speakerRef.current = createTutorSpeaker({
      onSpeakingChange(speaking) {
        setIsAiSpeaking(speaking);
        if (!speaking) setPlayingId(null);
      },
      onAmplitude(level) {
        setAudioLevel(level);
      },
    });
  }
  const [transcript, setTranscript] = useState("");
  const [micStatus, setMicStatus] = useState("");
  const { script, scenario } = getScenarioDialogue(
    scenarioId,
    lang,
    nativeLang,
  );
  const turnIdx = messages.length % 6;
  const suggestedReply = script[turnIdx + 1] ?? script[1];

  useEffect(() => {
    if (!getAuthToken()) return;
    let mounted = true;
    apiFetchTutorChats()
      .then((remoteChats) => {
        if (!mounted || !remoteChats || remoteChats.length === 0) return;
        const mapped: TutorChatSession[] = remoteChats.map((rc) => ({
          id: rc.id,
          title: rc.title,
          scenarioId: rc.scenarioId,
          lang: rc.lang,
          updatedAt: rc.updatedAt,
          messages: rc.messages.map((m) => ({
            id: m.id,
            user: m.user,
            text: m.text,
            translation: m.translation,
            feedback: m.feedback,
            correction: m.correction,
          })),
        }));
        setChats(mapped);
        setActiveChatId(mapped[0].id);
        setScenarioId(mapped[0].scenarioId);
        setMessages(mapped[0].messages);
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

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

  function stopAllSpeech() {
    streamAbort.current?.abort();
    streamAbort.current = null;
    speakerRef.current?.stop();
    setPlayingId(null);
    setAudioLevel(0);
  }

  function handleNewChat() {
    cancelRecording();
    conversation.current++;
    stopAllSpeech();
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
    cancelRecording();
    conversation.current++;
    stopAllSpeech();
    setActiveChatId(found.id);
    setScenarioId(found.scenarioId);
    setMessages(found.messages);
    setInput("");
    setError("");
    setChatsOpen(false);
  }

  function handleDeleteChat(id: string) {
    void apiDeleteTutorChat(id).catch(() => {});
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
      streamAbort.current?.abort();
      speakerRef.current?.stop();
    };
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages.length]);

  useEffect(() => {
    if (!isRecording || mode === "voice") {
      setRecSeconds(0);
      return;
    }
    const timer = window.setInterval(() => setRecSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(timer);
  }, [isRecording, mode]);

  // Leave a short gap after playback so the microphone doesn't transcribe the tutor.
  useEffect(() => {
    if (!inCall || mode !== "voice" || busy || isAiSpeaking || playingId ||
        micStatus || isRecording || error || recording.current) return;
    const timer = window.setTimeout(() => {
      if (!document.hidden && !recording.current && !speakerRef.current?.isSpeaking())
        startMicCapture();
    }, 350);
    return () => clearTimeout(timer);
  }, [inCall, mode, busy, isAiSpeaking, playingId, micStatus, isRecording, error, lang]);

  useEffect(() => {
    if (!inCall) return;
    const pause = () => {
      if (document.hidden) endCall();
    };
    document.addEventListener("visibilitychange", pause);
    return () => document.removeEventListener("visibilitychange", pause);
  }, [inCall]);

  function handlePlay(id: string, text: string, rate = 0.94) {
    if (inCall && recording.current) cancelRecording();
    if (playingId === id && speakerRef.current?.isSpeaking()) {
      speakerRef.current.stop();
      setPlayingId(null);
      return;
    }
    speakerRef.current?.stop();
    setPlayingId(id);
    speakerRef.current?.enqueue(text, lang, rate);
  }

  async function sendMessage(raw: string) {
    const value = raw.trim();
    if (!value || busy || recording.current) return;
    const version = conversation.current;
    stopAllSpeech();
    setBusy(true);
    setError("");

    const userMsg: TutorMessage = {
      id: `u-${Date.now()}`,
      user: true,
      text: value,
    };
    const aiId = `a-${Date.now() + 1}`;
    const aiPlaceholder: TutorMessage = {
      id: aiId,
      text: "",
    };

    const historySnapshot = [...messages];
    setMessages((prev) => [...prev, userMsg, aiPlaceholder]);
    setInput("");

    const controller = new AbortController();
    streamAbort.current = controller;
    const shouldSpeak = autoSpeak || mode === "voice";
    const proficiencyLevel = (() => {
      try {
        return JSON.parse(localStorage.getItem("level") || "null") || levels[0];
      } catch {
        return localStorage.getItem("level") || levels[0];
      }
    })();
    const targetLanguage = names[lang] ?? "English";
    const nativeLanguage = names[nativeLang] ?? "English";

    try {
      const finalReply = await streamOllamaChat({
        userMessage: value,
        history: historySnapshot,
        targetLanguage,
        targetLocale: locales[lang] ?? "en-US",
        nativeLanguage,
        proficiencyLevel,
        scenario,
        signal: controller.signal,
        onToken({ text, translation }) {
          if (version !== conversation.current) return;
          setMessages((prev) =>
            prev.map((m) =>
              m.id === aiId ? { ...m, text, translation } : m,
            ),
          );
        },
        onSentence(sentence) {
          if (version !== conversation.current || !shouldSpeak) return;
          setPlayingId(aiId);
          speakerRef.current?.enqueue(sentence, lang, 0.96);
        },
      });

      if (version !== conversation.current) return;
      if (!finalReply) {
        setMessages((prev) => prev.filter((m) => m.id !== aiId));
      } else if (getAuthToken()) {
        // Persist completed chat turn to Laravel database
        window.setTimeout(() => {
          setMessages((latestMsgs) => {
            const firstUser = latestMsgs.find((m) => m.user)?.text;
            const chatTitle = firstUser
              ? firstUser.slice(0, 36)
              : topics[scenarioId] ?? "Free Conversation";
            void apiUpsertTutorChat({
              id: activeChatId,
              title: chatTitle,
              scenarioId,
              lang,
              updatedAt: Date.now(),
              messages: latestMsgs,
            }).catch(() => {});
            return latestMsgs;
          });
        }, 50);
      }
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return;
      if (version === conversation.current) {
        setInCall(false);
        setMessages((prev) => prev.filter((m) => m.id !== aiId || m.text.length > 0));
        setError(e instanceof Error ? e.message : String(e));
      }
    } finally {
      if (streamAbort.current === controller) streamAbort.current = null;
      if (version === conversation.current) setBusy(false);
    }
  }

  function startMicCapture() {
    const draft = input.trimEnd();
    const combine = (text: string) => [draft, text].filter(Boolean).join(" ");

    setMicStatus("Opening microphone…");
    const finish = () => {
      recording.current = null;
      setIsRecording(false);
      setMicStatus("");
      setAudioLevel(0);
    };
    recording.current = startVoiceCapture(dictation, {
      handsFree: mode === "voice",
      locale: locales[lang] ?? "en-US",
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
      amplitude(level) {
        setAudioLevel(level);
      },
      error(message) {
        finish();
        setInCall(false);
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

  function toggleMic() {
    if (mode === "voice") {
      if (inCall) {
        endCall();
        return;
      }
      if (busy) return;
      stopAllSpeech();
      setError("");
      setTranscript("");
      setInCall(true);
      startMicCapture();
      return;
    }
    if (recording.current) {
      recording.current.stop();
      return;
    }
    if (busy) return;
    stopAllSpeech();
    setError("");
    setTranscript("");
    startMicCapture();
  }

  function endCall() {
    cancelRecording();
    stopAllSpeech();
    setBusy(false);
    setMessages(prev => prev.filter(m => m.user || m.text.trim()));
  }

  function cancelRecording() {
    setInCall(false);
    recording.current?.cancel();
    recording.current = null;
    setIsRecording(false);
    setMicStatus("");
    setTranscript("");
  }
  function switchMode(next: "voice" | "chat") {
    if (next === mode) return;
    if (inCall) endCall();
    else cancelRecording();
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
    stopAllSpeech();
  }

  const tutorState: "idle" | "listening" | "processing" | "speaking" | "error" =
    isRecording
      ? "listening"
      : busy || micStatus
        ? "processing"
        : isAiSpeaking || playingId
          ? "speaking"
          : error
            ? "error"
            : "idle";

  const languageName = names[lang]?.split(" ")[0] ?? "English";
  const resolvedUserAvatar = (() => {
    if (avatarUrl) return avatarUrl;
    try {
      return JSON.parse(localStorage.getItem("avatarUrl") || "null") || "";
    } catch {
      return localStorage.getItem("avatarUrl") || "";
    }
  })();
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
        onSelectLang={(next) => { if (inCall) endCall(); onSelectLang(next); }}
        nativeLang={nativeLang}
        onSelectNative={onSelectNative}
        dark={dark}
        onToggleDark={onToggleDark}
        streak={streak}
        onOpenChats={() => { if (inCall) endCall(); setChatsOpen(true); }}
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
              inCall={inCall}
              audioLevel={audioLevel}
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
                    userAvatarUrl={resolvedUserAvatar}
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
