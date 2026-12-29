import { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  MessageSquare,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { names } from "@/data";
import { TUTOR_SCENARIOS } from "./scenarios";
import type { TutorMessage } from "./TutorMessageList";

export interface TutorChatSession {
  id: string;
  title: string;
  scenarioId: number;
  lang: number;
  messages: TutorMessage[];
  updatedAt: number;
}

export interface TutorChatsSheetProps {
  open: boolean;
  onClose: () => void;
  chats: TutorChatSession[];
  activeChatId: string;
  onSelectChat: (id: string) => void;
  onNewChat: () => void;
  onDeleteChat: (id: string) => void;
}

export function TutorChatsSheet({
  open,
  onClose,
  chats,
  activeChatId,
  onSelectChat,
  onNewChat,
  onDeleteChat,
}: TutorChatsSheetProps) {
  const [query, setQuery] = useState("");
  const reduced = useReducedMotion();

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const sorted = [...chats].sort((a, b) => b.updatedAt - a.updatedAt);
    if (!q) return sorted;
    return sorted.filter((c) => {
      const scenarioTitle =
        TUTOR_SCENARIOS[c.scenarioId]?.title.toLowerCase() ?? "";
      const langName = names[c.lang]?.toLowerCase() ?? "";
      const textHit = c.messages.some((m) =>
        m.text.toLowerCase().includes(q),
      );
      return (
        c.title.toLowerCase().includes(q) ||
        scenarioTitle.includes(q) ||
        langName.includes(q) ||
        textHit
      );
    });
  }, [chats, query]);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center"
          role="dialog"
          aria-modal="true"
          aria-label="Tutor conversations"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/45 backdrop-blur-[2px]"
          />

          {/* Bottom Sheet */}
          <motion.div
            initial={reduced ? { opacity: 0 } : { y: "100%" }}
            animate={reduced ? { opacity: 1 } : { y: 0 }}
            exit={reduced ? { opacity: 0 } : { y: "100%" }}
            transition={
              reduced
                ? { duration: 0.15 }
                : { type: "spring", stiffness: 360, damping: 34, mass: 0.85 }
            }
            className="relative z-10 flex max-h-[82dvh] w-full max-w-[680px] flex-col rounded-t-3xl border-x-[1.5px] border-t-[1.5px] border-[var(--border)] bg-[var(--card)] shadow-2xl"
          >
            {/* Grabber handle */}
            <div className="flex justify-center pt-3 pb-1">
              <span className="h-1.5 w-11 rounded-full bg-[var(--border)]" />
            </div>

            {/* Header */}
            <div className="flex items-center justify-between gap-3 px-5 pb-3 pt-1">
              <div>
                <h2 className="text-base sm:text-lg font-extrabold text-[var(--foreground)]">
                  Conversations
                </h2>
                <p className="text-xs font-medium text-[var(--muted-foreground)]">
                  {chats.length} {chats.length === 1 ? "chat" : "chats"} saved
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onNewChat}
                  className="inline-flex items-center gap-1.5 rounded-xl border-[1.5px] border-b-[3px] border-[#3730a3] bg-[#4f46e5] px-3.5 py-2 text-xs font-extrabold text-white transition-transform active:translate-y-0.5"
                >
                  <Plus size={14} />
                  New Chat
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close chats sheet"
                  className="flex h-9 w-9 items-center justify-center rounded-xl border-[1.5px] border-b-[3px] border-[var(--border)] bg-[var(--background)] text-[var(--foreground)] transition-transform active:translate-y-0.5"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            {/* Search bar */}
            <div className="px-5 pb-3">
              <div className="flex items-center gap-2.5 rounded-2xl border-[1.5px] border-b-[3px] border-[var(--border)] bg-[var(--background)] px-3.5 py-2.5 focus-within:border-[#4f46e5]">
                <Search
                  size={16}
                  className="shrink-0 text-[var(--muted-foreground)]"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search chats, topics, or messages..."
                  className="w-full bg-transparent text-sm font-medium text-[var(--foreground)] placeholder:text-[var(--muted-foreground)] focus:outline-none"
                />
                {query && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => setQuery("")}
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[var(--muted-foreground)] hover:bg-[var(--muted)]"
                  >
                    <X size={13} />
                  </button>
                )}
              </div>
            </div>

            {/* Chat list */}
            <div className="flex-1 space-y-2 overflow-y-auto px-5 pb-6">
              {filtered.length === 0 ? (
                <div className="py-10 text-center">
                  <p className="text-sm font-semibold text-[var(--muted-foreground)]">
                    No matching chats found.
                  </p>
                </div>
              ) : (
                filtered.map((chat) => {
                  const sc = TUTOR_SCENARIOS[chat.scenarioId] ?? TUTOR_SCENARIOS[0];
                  const Icon = sc.icon;
                  const isActive = chat.id === activeChatId;
                  const lastMsg = chat.messages[chat.messages.length - 1]?.text;

                  return (
                    <div
                      key={chat.id}
                      className={
                        "flex items-center gap-2 rounded-2xl border-[1.5px] border-b-[3px] p-2.5 transition-colors " +
                        (isActive
                          ? "border-[#4f46e5] bg-[#4f46e5]/8"
                          : "border-[var(--border)] bg-[var(--background)] hover:border-[#4f46e5]/50")
                      }
                    >
                      <button
                        type="button"
                        onClick={() => onSelectChat(chat.id)}
                        className="flex min-w-0 flex-1 items-center gap-3 text-left"
                      >
                        <span
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-[1.5px] border-b-[3px]"
                          style={{
                            backgroundColor: sc.avatarBg,
                            color: sc.avatarColor,
                            borderColor: `color-mix(in srgb, ${sc.avatarColor} 35%, transparent)`,
                          }}
                        >
                          <Icon size={17} />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="truncate text-sm font-extrabold text-[var(--foreground)]">
                              {chat.title}
                            </span>
                            {isActive && (
                              <span className="shrink-0 rounded-full bg-[#4f46e5] px-2 py-0.5 text-[10px] font-bold text-white">
                                Active
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 truncate text-xs font-medium text-[var(--muted-foreground)]">
                            {lastMsg
                              ? lastMsg
                              : `${sc.title} · ${names[chat.lang]}`}
                          </p>
                        </div>
                        <span className="hidden sm:inline-flex shrink-0 items-center gap-1 rounded-lg bg-[var(--muted)] px-2 py-1 text-[11px] font-bold text-[var(--muted-foreground)]">
                          <MessageSquare size={11} />
                          {chat.messages.length}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onDeleteChat(chat.id)}
                        aria-label={`Delete ${chat.title}`}
                        title="Delete chat"
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--card)] text-[var(--muted-foreground)] transition-colors hover:border-rose-500/50 hover:text-rose-500"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
