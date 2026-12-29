import { Choice } from "@/components/ui/Choice";
import { lazy, Suspense, useState } from "react";
import {
  Check,
  Coffee,
  Volume2,
  Droplets,
  BookOpen,
  Headphones,
  Blocks,
  Brain,
} from "lucide-react";
import { names, locales } from "@/data";
import { LESSON_WORDS, tKey } from "@/lessonWords";
import {
  playPronunciation,
  stopPronunciation,
  useAudioStatus,
} from "@/lib/pronunciation";
import { RollingNumber } from "./ui/rolling-number";

const WordBank = lazy(() => import("./ui/word-bank"));
const modes = [
  ["Listen", Headphones],
  ["Quick quiz", Brain],
  ["Build a phrase", Blocks],
] as const;
const examples = {
  en: ["C", "see", "car", "A coffee, please."],
  es: ["C", "ce", "casa", "Un café, por favor."],
  fr: ["C", "cé", "car", "Un café, s’il vous plaît."],
  tr: ["K", "ke", "kapı", "Bir kahve, lütfen."],
  de: ["K", "kah", "Kamm", "Einen Kaffee, bitte."],
} as const;

export function SoundDemo({
  lang,
  onChange,
  dark,
}: {
  lang: number;
  dark: boolean;
  onChange: (lang: number) => void;
}) {
  const [mode, setMode] = useState(0);
  const [question, setQuestion] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [slow, setSlow] = useState(false);
  const [heard, setHeard] = useState<number[]>([]);
  const audio = useAudioStatus();
  const key = tKey(lang);
  if (key === "ar") return null;
  const [letter, name, example, sentence] = examples[key];
  const words = LESSON_WORDS[key];
  const vocab = [
    [words.water, Droplets],
    [words.coffee, Coffee],
    [words.book, BookOpen],
  ] as const;
  const target = [1, 2, 0][question];
  const tokens = sentence.replace(/[.,]/g, "").split(" ");
  function switchMode(index: number) {
    stopPronunciation();
    setMode(index);
    setPicked(null);
    setQuestion(0);
  }
  const items = [
    ["Letter", letter, name],
    ["/k/ sound in", example, example],
    ["Word", LESSON_WORDS[key].coffee, LESSON_WORDS[key].coffee],
    ["Sentence", sentence, sentence],
  ];
  return (
    <div className="soundDemo">
      <div className="soundHead">
        <h3>
          <Coffee size={22} /> At the café
        </h3>
        <Choice
          label="Practice language and accent"
          options={names}
          value={lang}
          onChange={onChange}
        />
        <button
          className="btn secondaryBtn"
          aria-pressed={slow}
          onClick={() => setSlow(!slow)}
        >
          Slow audio
        </button>
      </div>
      <div className="demoModes" role="group" aria-label="Try an activity">
        {modes.map(([label, Icon], i) => (
          <button
            key={label}
            aria-pressed={mode === i}
            onClick={() => switchMode(i)}
          >
            <Icon size={17} />
            {label}
          </button>
        ))}
      </div>
      {mode === 0 ? (
        <>
          <div className="soundSteps">
            {items.map(([label, display, text], i) => {
              const active = audio.source === "sample" + i;
              return (
                <button
                  key={label}
                  lang={locales[lang]}
                  className="soundStep"
                  data-active={active}
                  onClick={() =>
                    playPronunciation(
                      text,
                      lang,
                      slow ? 0.64 : 0.92,
                      (success) => {
                        if (!success) return;
                        setHeard((prev) =>
                          prev.includes(i) ? prev : [...prev, i],
                        );
                      },
                      "sample" + i,
                    )
                  }
                >
                  <small lang="en">
                    {label} {heard.includes(i) && <Check size={15} />}
                  </small>
                  <span>
                    <Volume2 size={18} />
                    {display}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="soundFoot">
            <span aria-live="polite">
              {heard.length === 4
                ? "Practice complete!"
                : "Tap each card to listen"}
            </span>
            <progress
              max={4}
              value={heard.length}
              aria-label="Samples played"
            />
            <span>
              <RollingNumber value={heard.length} />
              /4
            </span>
          </div>
        </>
      ) : mode === 1 ? (
        <div className="miniQuiz">
          <div className="demoQuestion">
            <h3>Which picture matches “{vocab[target][0]}”?</h3>
            <button
              className="qzIconCircle"
              aria-label="Hear the word"
              onClick={() =>
                playPronunciation(
                  vocab[target][0],
                  lang,
                  slow ? 0.64 : 0.92,
                  undefined,
                  "preview",
                )
              }
            >
              <Volume2 size={18} />
            </button>
          </div>
          <div className="demoAnswers">
            {vocab.map(([word, Icon], i) => (
              <button
                key={word}
                aria-label={["Water", "Coffee", "Book"][i]}
                className={
                  "lsVisualCard " +
                  (picked === null
                    ? ""
                    : i === target
                      ? "matched"
                      : i === picked
                        ? "wrong"
                        : "")
                }
                onClick={() => {
                  setPicked(i);
                  playPronunciation(
                    word,
                    lang,
                    slow ? 0.64 : 0.92,
                    undefined,
                    "preview",
                  );
                }}
              >
                <Icon size={38} strokeWidth={1.8} />
                <span>{picked === null ? i + 1 : word}</span>
              </button>
            ))}
          </div>
          <div className="demoQuestion">
            <span role="status">
              {picked === null
                ? "Choose a picture"
                : picked === target
                  ? "Correct!"
                  : "Try again · Listen to the word"}
            </span>
            <button
              className="btn"
              disabled={picked !== target}
              onClick={() => {
                if (question === 2) switchMode(2);
                else {
                  setQuestion(question + 1);
                  setPicked(null);
                  stopPronunciation();
                }
              }}
            >
              {question === 2 ? "Build a phrase" : "Next word"}
            </button>
          </div>
        </div>
      ) : (
        <Suspense fallback={<p role="status">Loading exercise…</p>}>
          <WordBank
            instruction={"Order a coffee in " + names[lang].split(" ")[0]}
            prompt="☕  A coffee, please."
            words={[...tokens.slice(1), words.water, tokens[0]]}
            answers={[sentence]}
            theme={dark ? "dark" : "light"}
            onContinue={() => switchMode(0)}
            onSkip={() => switchMode(1)}
            audioControls={
              <button
                className="qzIconCircle"
                aria-label="Hear the phrase"
                onClick={() =>
                  playPronunciation(
                    sentence,
                    lang,
                    slow ? 0.64 : 0.92,
                    undefined,
                    "preview",
                  )
                }
              >
                <Volume2 size={18} />
              </button>
            }
          />
        </Suspense>
      )}
    </div>
  );
}
