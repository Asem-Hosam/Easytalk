"use client";

import { cn } from "@/lib/utils";
import { motion, useReducedMotion, AnimatePresence } from "framer-motion";
import { useState, useRef, useEffect } from "react";

export interface Character {
  id?: string | number;
  emoji: string;
  name: string;
  online: boolean;
  backgroundColor?: string;
  gradientFrom?: string;
  gradientTo?: string;
  gradientColors?: string;
  avatar?: string;
}

export interface MessageDockProps {
  characters?: Character[];
  onMessageSend?: (
    message: string,
    character: Character,
    characterIndex: number,
  ) => void;
  onCharacterSelect?: (character: Character, characterIndex: number) => void;
  onDockToggle?: (isExpanded: boolean) => void;
  className?: string;
  expandedWidth?: number;
  position?: "bottom" | "top";
  showSparkleButton?: boolean;
  showMenuButton?: boolean;
  enableAnimations?: boolean;
  animationDuration?: number;
  placeholder?: (characterName: string) => string;
  theme?: "light" | "dark" | "auto";
  autoFocus?: boolean;
  closeOnClickOutside?: boolean;
  closeOnEscape?: boolean;
  closeOnSend?: boolean;
}

const defaultCharacters: Character[] = [
  { emoji: "✨", name: "Sparkle", online: false },
  {
    emoji: "☕",
    name: "Barista",
    online: true,
    backgroundColor: "bg-blue-100",
    gradientFrom: "from-blue-100",
    gradientTo: "to-indigo-50",
    gradientColors: "#dbeafe, #eef2ff",
  },
  {
    emoji: "✈️",
    name: "Airport Agent",
    online: true,
    backgroundColor: "bg-amber-100",
    gradientFrom: "from-amber-100",
    gradientTo: "to-yellow-50",
    gradientColors: "#fef3c7, #fefce8",
  },
  {
    emoji: "💼",
    name: "Interviewer",
    online: true,
    backgroundColor: "bg-emerald-100",
    gradientFrom: "from-emerald-100",
    gradientTo: "to-green-50",
    gradientColors: "#d1fae5, #f0fdf4",
  },
  { emoji: "🤖", name: "Coach", online: false },
];

const getGradientColors = (character: Character) => {
  return character.gradientColors || "#dbeafe, #eef2ff";
};

export function MessageDock({
  characters = defaultCharacters,
  onMessageSend,
  onCharacterSelect,
  onDockToggle,
  className,
  expandedWidth = 420,
  position = "bottom",
  showSparkleButton = true,
  showMenuButton = true,
  enableAnimations = true,
  animationDuration = 1,
  placeholder = (name: string) => `Message ${name}...`,
  theme = "light",
  autoFocus = true,
  closeOnClickOutside = true,
  closeOnEscape = true,
  closeOnSend = true,
}: MessageDockProps) {
  const shouldReduceMotion = useReducedMotion();
  const [expandedCharacter, setExpandedCharacter] = useState<number | null>(
    null,
  );
  const [messageInput, setMessageInput] = useState("");
  const dockRef = useRef<HTMLDivElement>(null);
  const [collapsedWidth, setCollapsedWidth] = useState<number>(250);
  const [hasInitialized, setHasInitialized] = useState(false);

  useEffect(() => {
    if (dockRef.current && !hasInitialized) {
      const width = dockRef.current.offsetWidth;
      if (width > 0) {
        setCollapsedWidth(width);
        setHasInitialized(true);
      }
    }
  }, [hasInitialized]);

  useEffect(() => {
    if (!closeOnClickOutside) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (dockRef.current && !dockRef.current.contains(event.target as Node)) {
        setExpandedCharacter(null);
        setMessageInput("");
        onDockToggle?.(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [closeOnClickOutside, onDockToggle]);

  const containerVariants = {
    hidden: { opacity: 0, y: 24, scale: 0.92 },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        type: "spring" as const,
        stiffness: 300,
        damping: 30,
        mass: 0.8,
      },
    },
  };

  const hoverAnimation = shouldReduceMotion
    ? { scale: 1.02 }
    : {
        scale: 1.06,
        y: -5,
        transition: { type: "spring" as const, stiffness: 400, damping: 25 },
      };

  const handleCharacterClick = (index: number) => {
    const character = characters[index];
    if (expandedCharacter === index) {
      setExpandedCharacter(null);
      setMessageInput("");
      onDockToggle?.(false);
    } else {
      setExpandedCharacter(index);
      onCharacterSelect?.(character, index);
      onDockToggle?.(true);
    }
  };

  const handleSendMessage = () => {
    if (messageInput.trim() && expandedCharacter !== null) {
      const character = characters[expandedCharacter];
      onMessageSend?.(messageInput, character, expandedCharacter);
      setMessageInput("");
      if (closeOnSend) {
        setExpandedCharacter(null);
        onDockToggle?.(false);
      }
    }
  };

  const selectedCharacter =
    expandedCharacter !== null ? characters[expandedCharacter] : null;
  const isExpanded = expandedCharacter !== null;

  const positionClasses =
    position === "top"
      ? "relative mx-auto w-fit z-20"
      : "relative mx-auto w-fit z-20";

  return (
    <motion.div
      ref={dockRef}
      className={cn(positionClasses, className)}
      initial={enableAnimations ? "hidden" : "visible"}
      animate="visible"
      variants={enableAnimations ? containerVariants : undefined}
    >
      <motion.div
        className="rounded-full px-4 py-2 shadow-lg border border-gray-200/80"
        animate={{
          width: isExpanded ? expandedWidth : collapsedWidth,
          background:
            isExpanded && selectedCharacter
              ? `linear-gradient(to right, ${getGradientColors(selectedCharacter)})`
              : theme === "dark"
                ? "#1f2937"
                : "#ffffff",
        }}
        transition={
          enableAnimations
            ? {
                type: "spring",
                stiffness: isExpanded ? 300 : 500,
                damping: isExpanded ? 30 : 35,
                mass: isExpanded ? 0.8 : 0.6,
                background: {
                  duration: 0.2 * animationDuration,
                  ease: "easeInOut",
                },
              }
            : { duration: 0 }
        }
      >
        <div className="flex items-center gap-2 relative">
          {showSparkleButton && (
            <motion.div
              className="flex items-center justify-center"
              animate={{
                opacity: isExpanded ? 0 : 1,
                x: isExpanded ? -20 : 0,
                scale: isExpanded ? 0.8 : 1,
              }}
              transition={{ type: "spring", stiffness: 400, damping: 30 }}
            >
              <span
                className="w-9 h-9 flex items-center justify-center text-lg"
                aria-hidden="true"
              >
                💬
              </span>
            </motion.div>
          )}

          <motion.div
            className="w-px h-5 bg-gray-200 mr-1 -ml-1"
            animate={{
              opacity: isExpanded ? 0 : 1,
              scaleY: isExpanded ? 0 : 1,
            }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
          />

          {characters.slice(1, -1).map((character, index) => {
            const actualIndex = index + 1;
            const isSelected = expandedCharacter === actualIndex;

            return (
              <motion.div
                key={character.name}
                className={cn(
                  "relative",
                  isSelected && isExpanded && "absolute left-1 top-1 z-20",
                )}
                style={{
                  width: isSelected && isExpanded ? 0 : "auto",
                  minWidth: isSelected && isExpanded ? 0 : "auto",
                  overflow: "visible",
                }}
                animate={{
                  opacity: isExpanded && !isSelected ? 0 : 1,
                  y: isExpanded && !isSelected ? 40 : 0,
                  scale: isExpanded && !isSelected ? 0.8 : 1,
                }}
                transition={{ type: "spring", stiffness: 400, damping: 30 }}
              >
                <motion.button
                  type="button"
                  title={character.name}
                  className={cn(
                    "relative w-10 h-10 rounded-full flex items-center justify-center text-xl cursor-pointer",
                    isSelected && isExpanded
                      ? "bg-white/95"
                      : character.backgroundColor,
                  )}
                  onClick={() => handleCharacterClick(actualIndex)}
                  whileHover={!isExpanded ? hoverAnimation : { scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  aria-label={`Message ${character.name}`}
                >
                  <span className="text-xl">{character.emoji}</span>
                  {character.online && (
                    <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 border-2 border-white rounded-full" />
                  )}
                </motion.button>
              </motion.div>
            );
          })}

          <AnimatePresence>
            {isExpanded && (
              <motion.input
                type="text"
                value={messageInput}
                onChange={(e) => setMessageInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    handleSendMessage();
                  }
                  if (e.key === "Escape" && closeOnEscape) {
                    setExpandedCharacter(null);
                    setMessageInput("");
                    onDockToggle?.(false);
                  }
                }}
                placeholder={placeholder(selectedCharacter?.name || "")}
                className="w-[270px] absolute left-14 right-12 bg-transparent border-none outline-none text-sm font-medium z-50 text-gray-800 placeholder-gray-500"
                autoFocus={autoFocus}
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
              />
            )}
          </AnimatePresence>

          {showMenuButton && isExpanded && (
            <motion.button
              type="button"
              onClick={handleSendMessage}
              className="ml-auto w-9 h-9 flex items-center justify-center rounded-full bg-white hover:bg-gray-50 transition-colors disabled:opacity-50 cursor-pointer relative z-30"
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.92 }}
              disabled={!messageInput.trim()}
              aria-label="Send to character"
            >
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="text-gray-700"
              >
                <path d="m22 2-7 20-4-9-9-4z" />
                <path d="M22 2 11 13" />
              </svg>
            </motion.button>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
