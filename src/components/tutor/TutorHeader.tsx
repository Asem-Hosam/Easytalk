import { Choice } from "@/components/ui/Choice";
import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ChevronDown,
  Check,
  Volume2,
  VolumeX,
  SlidersHorizontal,
  Moon,
  Sun,
  AudioLines,
  MessageSquare,
  MessagesSquare,
} from "lucide-react";
import { routes as r } from "@/config/laravelRoutes";
import { names, nativeLanguages } from "@/data";
import {
  TUTOR_SCENARIOS,
  type SkillCategory,
  type TutorScenario,
} from "./scenarios";

export interface TutorHeaderProps {
  mode: "voice" | "chat";
  onModeChange: (mode: "voice" | "chat") => void;
  autoSpeak: boolean;
  onToggleAutoSpeak: () => void;
  lang: number;
  onSelectLang: (lang: number) => void;
  nativeLang: number;
  onSelectNative: (nativeLang: number) => void;
  dark: boolean;
  onToggleDark: () => void;
  streak: number;
  onOpenChats: () => void;
  chatsCount: number;
}

const CATEGORIES: SkillCategory[] = [
  "Everyday Life",
  "Travel",
  "Business",
  "Social Conversations",
];

export function TutorHeader({
  mode,
  onModeChange,
  autoSpeak,
  onToggleAutoSpeak,
  lang,
  onSelectLang,
  nativeLang,
  onSelectNative,
  dark,
  onToggleDark,
  streak,
  onOpenChats,
  chatsCount,
}: TutorHeaderProps) {
  const navigate = useNavigate();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const headerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if ((e.target as Element).closest(".choiceLayer")) return;
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setSettingsOpen(false);
      }
    };
    const escape = (e: KeyboardEvent) => {
      if (
        e.key === "Escape" &&
        !e.defaultPrevented &&
        !document.querySelector(".choiceLayer")
      ) {
        setSettingsOpen(false);
      }
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", escape);
    };
  }, []);

  return (
    <motion.header
      ref={headerRef}
      className="tutorHeaderCentered"
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
    >
      {/* Row 1: Centered Title + Compact Top-Right Utility Controls */}
      <div className="tutorTopTitleRow">
        <div className="tutorTopSpacer" style={{ gap: 8 }}>
          <button
            type="button"
            className="tutor2dIconBtn"
            aria-label="Back out of AI Tutor"
            title="Back"
            onClick={() => navigate(r.dashboard)}
          >
            <ArrowLeft size={16} />
          </button>
          <button
            type="button"
            className="tutor2dIconBtn"
            aria-label={`Open chats (${chatsCount})`}
            title="Chats"
            onClick={onOpenChats}
          >
            <MessagesSquare size={16} />
          </button>
        </div>
        <h1 className="tutorMainHeading">AI Tutor</h1>
        <div className="tutorTopUtilities">
          <button
            type="button"
            className="tutor2dIconBtn"
            aria-label={autoSpeak ? "Mute auto-speak" : "Enable auto-speak"}
            title={autoSpeak ? "Speaker on" : "Speaker off"}
            onClick={onToggleAutoSpeak}
          >
            {autoSpeak ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>

          <div className="tutorDropdownWrap">
            <button
              type="button"
              className="tutor2dIconBtn"
              aria-label="Tutor settings"
              aria-expanded={settingsOpen}
              onClick={() => {
                setSettingsOpen(!settingsOpen);
              }}
            >
              <SlidersHorizontal size={16} />
            </button>

            <AnimatePresence>
              {settingsOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -6, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.97 }}
                  transition={{ duration: 0.16, ease: "easeOut" }}
                  className="tutorPopover right settings"
                  role="dialog"
                >
                  <div className="tutorPopoverLabel">Preferences</div>
                  <label className="tutorSettingField">
                    <span>Learning</span>
                    <Choice
                      label="Learning"
                      options={names}
                      value={lang}
                      onChange={onSelectLang}
                    />
                  </label>

                  <label className="tutorSettingField">
                    <span>I speak</span>
                    <Choice
                      label="I speak"
                      options={nativeLanguages.map(
                        (n) => n.nativeName + " (" + n.name + ")",
                      )}
                      value={nativeLang}
                      onChange={onSelectNative}
                    />
                  </label>

                  <div className="tutorSettingRow">
                    <span>Appearance</span>
                    <button
                      type="button"
                      className="tutorThemeBtn"
                      onClick={onToggleDark}
                    >
                      {dark ? <Sun size={14} /> : <Moon size={14} />}
                      <span>{dark ? "Light" : "Dark"}</span>
                    </button>
                  </div>

                  <div className="tutorSettingFooter">
                    <span>Current streak</span>
                    <strong>{streak} days</strong>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Row 2: Centered 2D Chat / Voice Segmented Control */}
      <div className="tutorSegmented2D" role="tablist" aria-label="Tutor mode">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "chat"}
          className={mode === "chat" ? "active" : ""}
          onClick={() => onModeChange("chat")}
        >
          <MessageSquare size={15} />
          <span>Chat</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "voice"}
          className={mode === "voice" ? "active" : ""}
          onClick={() => onModeChange("voice")}
        >
          <AudioLines size={15} />
          <span>Voice</span>
        </button>
      </div>
    </motion.header>
  );
}
export function TutorSkills({
  scenario,
  onSelectScenario,
}: {
  scenario: TutorScenario;
  onSelectScenario: (id: number) => void;
}) {
  const [skillsOpen, setSkillsOpen] = useState(false);
  const row = useRef<HTMLDivElement>(null);
  const featuredSkills = TUTOR_SCENARIOS.filter((s) => s.featured);
  useEffect(() => {
    if (!skillsOpen) return;
    const outside = (event: PointerEvent) => {
      if (!row.current?.contains(event.target as Node)) setSkillsOpen(false);
    };
    const esc = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSkillsOpen(false);
        row.current
          ?.querySelector<HTMLButtonElement>("[aria-expanded]")
          ?.focus();
      }
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", esc);
    };
  }, [skillsOpen]);
  return (
    <div ref={row} className="tutorSkillsRow" role="group" aria-label="Skills">
      <div className="tutorFeaturedSkills">
        {featuredSkills.map((s) => {
          const Icon = s.icon;
          const active = s.id === scenario.id;
          return (
            <button
              key={s.id}
              type="button"
              className={"tutorSkillPill2D" + (active ? " active" : "")}
              aria-pressed={active}
              onClick={() => {
                setSkillsOpen(false);
                if (!active) onSelectScenario(s.id);
              }}
            >
              <span
                className="tutorSkillAvatar"
                style={{ background: s.avatarBg, color: s.avatarColor }}
              >
                <Icon size={13} />
              </span>
              <span>{s.shortLabel}</span>
            </button>
          );
        })}
      </div>

      <div className="tutorDropdownWrap">
        <button
          type="button"
          className={"tutorSkillPill2D" + (!scenario.featured ? " active" : "")}
          aria-label="All Skills"
          aria-expanded={skillsOpen}
          onClick={() => {
            setSkillsOpen(!skillsOpen);
          }}
        >
          <span>{scenario.featured ? "All Skills" : scenario.shortLabel}</span>
          <ChevronDown size={14} className="tutorMutedIcon" />
        </button>

        <AnimatePresence>
          {skillsOpen && (
            <motion.div
              initial={{ opacity: 0, y: -6, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.97 }}
              transition={{ duration: 0.16, ease: "easeOut" }}
              className="tutorPopover skills"
              role="menu"
            >
              {CATEGORIES.map((cat) => {
                const items = TUTOR_SCENARIOS.filter((s) => s.category === cat);
                if (!items.length) return null;
                return (
                  <div key={cat} className="tutorSkillGroup">
                    <div className="tutorPopoverLabel">{cat}</div>
                    {items.map((s) => {
                      const Icon = s.icon;
                      const active = s.id === scenario.id;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          className={
                            "tutorPopoverItem" + (active ? " active" : "")
                          }
                          onClick={() => {
                            if (!active) onSelectScenario(s.id);
                            setSkillsOpen(false);
                          }}
                        >
                          <span
                            className="tutorSkillAvatar"
                            style={{
                              background: s.avatarBg,
                              color: s.avatarColor,
                            }}
                          >
                            <Icon size={14} />
                          </span>
                          <span className="tutorSkillName">{s.title}</span>
                          {active && (
                            <Check size={15} className="tutorCheckIcon" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
