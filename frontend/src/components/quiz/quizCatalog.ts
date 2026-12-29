import {
  Briefcase,
  Coffee,
  MessageSquare,
  Plane,
  ShoppingBag,
  Utensils,
  type LucideIcon,
} from "lucide-react";
import { dialogue, names } from "@/data";
import { apiSaveQuizAttempt } from "@/config/laravelRoutes";

export type QuizCategory = "All" | "Everyday" | "Travel" | "Career" | "Social";
export type QuizSkill = "Listening" | "Vocabulary" | "Grammar" | "Phrasing";
export type QuizDifficulty = "Beginner" | "Intermediate" | "Advanced";

export interface QuizDefinition {
  id: number;
  slug: string;
  title: string;
  description: string;
  category: Exclude<QuizCategory, "All">;
  difficulty: QuizDifficulty;
  difficultyLevel: 1 | 2 | 3;
  estimatedMinutes: number;
  xpReward: number;
  skills: QuizSkill[];
  icon: LucideIcon;
  accentColor: string;
}

export type RichQuizQuestion =
  | {
      id: string;
      type: "pairs";
      skill: QuizSkill;
      prompt: string;
      subtitle: string;
      pairs: { target: string; native: string }[];
      referenceTarget: string;
      referenceNative: string;
    }
  | {
      id: string;
      type: "meaning";
      skill: QuizSkill;
      prompt: string;
      subtitle: string;
      word: string;
      options: string[];
      answer: string;
      referenceTarget: string;
      referenceNative: string;
    }
  | {
      id: string;
      type: "listen_tiles";
      skill: QuizSkill;
      prompt: string;
      subtitle: string;
      audioText: string;
      meaning: string;
      answerTokens: string[];
      bank: string[];
      referenceTarget: string;
      referenceNative: string;
    }
  | {
      id: string;
      type: "fill_blank";
      skill: QuizSkill;
      prompt: string;
      subtitle: string;
      audioText: string;
      meaning: string;
      before: string;
      after: string;
      answer: string;
      accents: string[];
      referenceTarget: string;
      referenceNative: string;
    }
  | {
      id: string;
      type: "translate_tiles";
      skill: QuizSkill;
      prompt: string;
      subtitle: string;
      sourceText: string;
      answerTokens: string[];
      bank: string[];
      referenceTarget: string;
      referenceNative: string;
    };

export const QUIZ_CATALOG: QuizDefinition[] = [
  {
    id: 1,
    slug: "ordering-coffee",
    title: "Ordering Coffee",
    description:
      "Master café greetings, drink sizes, polite requests, and quick counter checkouts.",
    category: "Everyday",
    difficulty: "Beginner",
    difficultyLevel: 1,
    estimatedMinutes: 2,
    xpReward: 60,
    skills: ["Vocabulary", "Listening", "Phrasing"],
    icon: Coffee,
    accentColor: "#f59e0b",
  },
  {
    id: 2,
    slug: "airport-transit",
    title: "At the Airport",
    description:
      "Navigate flight check-in, boarding passes, luggage rules, and gate directions.",
    category: "Travel",
    difficulty: "Intermediate",
    difficultyLevel: 2,
    estimatedMinutes: 3,
    xpReward: 80,
    skills: ["Listening", "Phrasing", "Grammar"],
    icon: Plane,
    accentColor: "#0ea5e9",
  },
  {
    id: 3,
    slug: "job-interview",
    title: "Job Interview",
    description:
      "Introduce your role, articulate strengths clearly, and confirm start dates.",
    category: "Career",
    difficulty: "Advanced",
    difficultyLevel: 3,
    estimatedMinutes: 4,
    xpReward: 100,
    skills: ["Phrasing", "Grammar", "Vocabulary"],
    icon: Briefcase,
    accentColor: "#6366f1",
  },
  {
    id: 4,
    slug: "city-shopping",
    title: "City Shopping",
    description:
      "Ask for clothing sizes, compare prices, try items on, and pay at checkout.",
    category: "Everyday",
    difficulty: "Beginner",
    difficultyLevel: 1,
    estimatedMinutes: 2,
    xpReward: 60,
    skills: ["Vocabulary", "Phrasing"],
    icon: ShoppingBag,
    accentColor: "#ec4899",
  },
  {
    id: 5,
    slug: "dining-out",
    title: "Dining & Reservations",
    description:
      "Book a table for two, ask for recommendations, and request the bill politely.",
    category: "Travel",
    difficulty: "Intermediate",
    difficultyLevel: 2,
    estimatedMinutes: 3,
    xpReward: 85,
    skills: ["Listening", "Vocabulary", "Grammar"],
    icon: Utensils,
    accentColor: "#10b981",
  },
  {
    id: 6,
    slug: "daily-social",
    title: "Small Talk & Social",
    description:
      "Break the ice naturally, talk about weekend plans, and keep casual chats flowing.",
    category: "Social",
    difficulty: "Intermediate",
    difficultyLevel: 2,
    estimatedMinutes: 3,
    xpReward: 75,
    skills: ["Phrasing", "Listening", "Grammar"],
    icon: MessageSquare,
    accentColor: "#8b5cf6",
  },
];

type LangCode = "en" | "es" | "fr" | "de" | "tr" | "ar";

interface TopicLexicon {
  pairs: [string, string, string, string];
  keyWord: string;
  sentence: string;
  distractors: [string, string, string];
}

const TOPIC_LEXICON: Record<number, Record<LangCode, TopicLexicon>> = {
  1: {
    en: {
      pairs: ["coffee", "milk", "sugar", "small"],
      keyWord: "thank you",
      sentence: "a coffee with milk please",
      distractors: ["water", "bread", "cold"],
    },
    es: {
      pairs: ["café", "leche", "azúcar", "pequeño"],
      keyWord: "gracias",
      sentence: "un café con leche por favor",
      distractors: ["agua", "pan", "frío"],
    },
    fr: {
      pairs: ["café", "lait", "sucre", "petit"],
      keyWord: "merci",
      sentence: "un café au lait s'il vous plaît",
      distractors: ["eau", "pain", "froid"],
    },
    tr: {
      pairs: ["kahve", "süt", "şeker", "küçük"],
      keyWord: "teşekkür ederim",
      sentence: "sütlü bir kahve lütfen",
      distractors: ["su", "ekmek", "soğuk"],
    },
    de: {
      pairs: ["Kaffee", "Milch", "Zucker", "klein"],
      keyWord: "danke",
      sentence: "einen Kaffee mit Milch bitte",
      distractors: ["Wasser", "Brot", "kalt"],
    },
    ar: {
      pairs: ["قهوة", "حليب", "سكر", "صغير"],
      keyWord: "شكراً",
      sentence: "قهوة بالحليب من فضلك",
      distractors: ["ماء", "خبز", "بارد"],
    },
  },
  2: {
    en: {
      pairs: ["passport", "flight", "luggage", "ticket"],
      keyWord: "boarding gate",
      sentence: "where is the boarding gate",
      distractors: ["hotel", "train", "late"],
    },
    es: {
      pairs: ["pasaporte", "vuelo", "equipaje", "billete"],
      keyWord: "puerta de embarque",
      sentence: "dónde está la puerta de embarque",
      distractors: ["hotel", "tren", "tarde"],
    },
    fr: {
      pairs: ["passeport", "vol", "bagages", "billet"],
      keyWord: "porte d'embarquement",
      sentence: "où est la porte d'embarquement",
      distractors: ["hôtel", "train", "tard"],
    },
    tr: {
      pairs: ["pasaport", "uçuş", "bagaj", "bilet"],
      keyWord: "biniş kapısı",
      sentence: "biniş kapısı nerede",
      distractors: ["otel", "tren", "geç"],
    },
    de: {
      pairs: ["Reisepass", "Flug", "Gepäck", "Ticket"],
      keyWord: "Flugsteig",
      sentence: "wo ist der Flugsteig",
      distractors: ["Hotel", "Zug", "spät"],
    },
    ar: {
      pairs: ["جواز سفر", "رحلة", "حقائب", "تذكرة"],
      keyWord: "بوابة الصعود",
      sentence: "أين بوابة الصعود للطائرة",
      distractors: ["فندق", "قطار", "متأخر"],
    },
  },
  3: {
    en: {
      pairs: ["team", "design", "experience", "Monday"],
      keyWord: "strengths",
      sentence: "I can start on Monday",
      distractors: ["weekend", "office", "later"],
    },
    es: {
      pairs: ["equipo", "diseño", "experiencia", "lunes"],
      keyWord: "puntos fuertes",
      sentence: "puedo empezar el lunes",
      distractors: ["oficina", "viernes", "tarde"],
    },
    fr: {
      pairs: ["équipe", "design", "expérience", "lundi"],
      keyWord: "points forts",
      sentence: "je peux commencer lundi",
      distractors: ["bureau", "vendredi", "tard"],
    },
    tr: {
      pairs: ["ekip", "tasarım", "deneyim", "pazartesi"],
      keyWord: "güçlü yönler",
      sentence: "pazartesi başlayabilirim",
      distractors: ["haftasonu", "ofis", "sonra"],
    },
    de: {
      pairs: ["Team", "Design", "Erfahrung", "Montag"],
      keyWord: "Stärken",
      sentence: "ich kann am Montag anfangen",
      distractors: ["Büro", "Freitag", "spät"],
    },
    ar: {
      pairs: ["فريق", "تصميم", "خبرة", "الإثنين"],
      keyWord: "نقاط القوة",
      sentence: "يمكنني البدء يوم الإثنين",
      distractors: ["مكتب", "الجمعة", "لاحقاً"],
    },
  },
  4: {
    en: {
      pairs: ["jacket", "size", "price", "card"],
      keyWord: "fitting room",
      sentence: "can I try this jacket on",
      distractors: ["shoes", "cash", "closed"],
    },
    es: {
      pairs: ["chaqueta", "talla", "precio", "tarjeta"],
      keyWord: "probador",
      sentence: "puedo probarme esta chaqueta",
      distractors: ["zapatos", "efectivo", "cerrado"],
    },
    fr: {
      pairs: ["veste", "taille", "prix", "carte"],
      keyWord: "cabine d'essayage",
      sentence: "puis-je essayer cette veste",
      distractors: ["chaussures", "espèces", "fermé"],
    },
    tr: {
      pairs: ["ceket", "beden", "fiyat", "kart"],
      keyWord: "deneme kabini",
      sentence: "bu ceketi deneyebilir miyim",
      distractors: ["ayakkabı", "nakit", "kapalı"],
    },
    de: {
      pairs: ["Jacke", "Größe", "Preis", "Karte"],
      keyWord: "Umkleidekabine",
      sentence: "kann ich diese Jacke anprobieren",
      distractors: ["Schuhe", "Bargeld", "geschlossen"],
    },
    ar: {
      pairs: ["سترة", "مقاس", "سعر", "بطاقة"],
      keyWord: "غرفة القياس",
      sentence: "هل يمكنني تجربة هذه السترة",
      distractors: ["حذاء", "نقداً", "مغلق"],
    },
  },
  5: {
    en: {
      pairs: ["table", "menu", "dinner", "bill"],
      keyWord: "reservation",
      sentence: "a table for two please",
      distractors: ["kitchen", "breakfast", "busy"],
    },
    es: {
      pairs: ["mesa", "menú", "cena", "cuenta"],
      keyWord: "reserva",
      sentence: "una mesa para dos por favor",
      distractors: ["cocina", "desayuno", "ocupado"],
    },
    fr: {
      pairs: ["table", "menu", "dîner", "addition"],
      keyWord: "réservation",
      sentence: "une table pour deux s'il vous plaît",
      distractors: ["cuisine", "déjeuner", "occupé"],
    },
    tr: {
      pairs: ["masa", "menü", "akşam yemeği", "hesap"],
      keyWord: "rezervasyon",
      sentence: "iki kişilik bir masa lütfen",
      distractors: ["mutfak", "kahvaltı", "meşgul"],
    },
    de: {
      pairs: ["Tisch", "Speisekarte", "Abendessen", "Rechnung"],
      keyWord: "Reservierung",
      sentence: "einen Tisch für zwei bitte",
      distractors: ["Küche", "Frühstück", "besetzt"],
    },
    ar: {
      pairs: ["طاولة", "قائمة الطعام", "عشاء", "الحساب"],
      keyWord: "حجز",
      sentence: "طاولة لشخصين من فضلك",
      distractors: ["مطبخ", "فطور", "مشغول"],
    },
  },
  6: {
    en: {
      pairs: ["morning", "weather", "walk", "tonight"],
      keyWord: "weekend plans",
      sentence: "the weather is lovely today",
      distractors: ["yesterday", "rain", "busy"],
    },
    es: {
      pairs: ["mañana", "tiempo", "paseo", "esta noche"],
      keyWord: "planes del fin de semana",
      sentence: "hace buen tiempo hoy",
      distractors: ["ayer", "lluvia", "ocupado"],
    },
    fr: {
      pairs: ["matin", "temps", "promenade", "ce soir"],
      keyWord: "projets du week-end",
      sentence: "il fait très beau aujourd'hui",
      distractors: ["hier", "pluie", "occupé"],
    },
    tr: {
      pairs: ["sabah", "hava", "yürüyüş", "bu akşam"],
      keyWord: "hafta sonu planları",
      sentence: "bugün hava çok güzel",
      distractors: ["dün", "yağmur", "meşgul"],
    },
    de: {
      pairs: ["Morgen", "Wetter", "Spaziergang", "heute Abend"],
      keyWord: "Wochenendpläne",
      sentence: "das Wetter ist heute schön",
      distractors: ["gestern", "Regen", "beschäftigt"],
    },
    ar: {
      pairs: ["صباح", "الطقس", "نزهة", "الليلة"],
      keyWord: "خطط نهاية الأسبوع",
      sentence: "الطقس جميل اليوم",
      distractors: ["أمس", "مطر", "مشغول"],
    },
  },
};

function getTargetCode(lang: number): LangCode {
  if (lang === 6) return "es";
  if (lang === 7) return "fr";
  if (lang === 8) return "de";
  if (lang === 9) return "tr";
  return "en";
}

function getNativeCode(nativeLang: number): LangCode {
  if (nativeLang === 1) return "ar";
  if (nativeLang === 2) return "es";
  if (nativeLang === 3) return "fr";
  if (nativeLang === 4) return "de";
  if (nativeLang === 5) return "tr";
  return "en";
}

export function buildQuizQuestions(
  quizId: number,
  targetLang: number,
  nativeLang: number,
): RichQuizQuestion[] {
  const safeId = QUIZ_CATALOG.some((q) => q.id === quizId) ? quizId : 1;
  const tCode = getTargetCode(targetLang);
  const rawNCode = getNativeCode(nativeLang);
  const nCode: LangCode = rawNCode === tCode ? "ar" : rawNCode;

  const lex = TOPIC_LEXICON[safeId] ?? TOPIC_LEXICON[1];
  const tLex = lex[tCode];
  const nLex = lex[nCode];

  const { script, translation } = dialogue(
    targetLang,
    (safeId - 1) % 3,
    nativeLang,
  );

  const q1: RichQuizQuestion = {
    id: `${safeId}-pairs`,
    type: "pairs",
    skill: "Vocabulary",
    prompt: "Match the pairs",
    subtitle: "Tap a spoken word on the left, then its meaning on the right.",
    pairs: tLex.pairs.map((w, idx) => ({
      target: w,
      native: nLex.pairs[idx],
    })),
    referenceTarget: tLex.pairs.join(", "),
    referenceNative: nLex.pairs.join(" · "),
  };

  const q2: RichQuizQuestion = {
    id: `${safeId}-meaning`,
    type: "meaning",
    skill: "Vocabulary",
    prompt: "Select the natural translation",
    subtitle: "Choose the expression that matches this meaning.",
    word: nLex.keyWord,
    options: [tLex.distractors[0], tLex.keyWord, tLex.distractors[1]],
    answer: tLex.keyWord,
    referenceTarget: tLex.keyWord,
    referenceNative: nLex.keyWord,
  };

  const listenClean = script[1].replace(/[.!?؟,]/g, "").trim();
  const listenTokens = listenClean.split(/\s+/);
  const q3: RichQuizQuestion = {
    id: `${safeId}-listen`,
    type: "listen_tiles",
    skill: "Listening",
    prompt: "Tap what you hear",
    subtitle: "Listen closely and assemble the spoken phrase in order.",
    audioText: script[1],
    meaning: translation[1],
    answerTokens: listenTokens,
    bank: [...listenTokens, tLex.distractors[0], tLex.distractors[2]].sort(
      (a, b) => a.localeCompare(b),
    ),
    referenceTarget: script[1],
    referenceNative: translation[1],
  };

  const blankBase = tLex.sentence;
  const blankParts = blankBase.split(/\s+/);
  const missingIndex = blankParts.length > 2 ? 1 : 0;
  const missingWord = blankParts[missingIndex] ?? blankParts[0];
  const accents =
    tCode === "es"
      ? ["á", "é", "í", "ó", "ú", "ü", "ñ"]
      : tCode === "fr"
        ? ["é", "è", "ê", "à", "ç", "ù", "ô"]
        : tCode === "tr"
          ? ["ç", "ğ", "ı", "İ", "ö", "ş", "ü"]
          : tCode === "de"
            ? ["ä", "ö", "ü", "ß"]
            : [];

  const q4: RichQuizQuestion = {
    id: `${safeId}-blank`,
    type: "fill_blank",
    skill: "Grammar",
    prompt: "Complete the spoken phrase",
    subtitle: "Listen to the full line and type the missing word.",
    audioText: tLex.sentence,
    meaning: nLex.sentence,
    before: blankParts.slice(0, missingIndex).join(" "),
    after: blankParts.slice(missingIndex + 1).join(" "),
    answer: missingWord,
    accents,
    referenceTarget: tLex.sentence,
    referenceNative: nLex.sentence,
  };

  const targetName = names[targetLang]?.split(" ")[0] ?? "Target";
  const targetTokens = tLex.sentence.split(/\s+/);
  const q5: RichQuizQuestion = {
    id: `${safeId}-translate`,
    type: "translate_tiles",
    skill: "Phrasing",
    prompt: `Build this in ${targetName}`,
    subtitle: "Tap the word tiles to form a natural sentence.",
    sourceText: nLex.sentence,
    answerTokens: targetTokens,
    bank: [...targetTokens, tLex.distractors[1], tLex.pairs[3]].sort((a, b) =>
      a.localeCompare(b),
    ),
    referenceTarget: tLex.sentence,
    referenceNative: nLex.sentence,
  };

  return [q1, q2, q3, q4, q5];
}

export interface StoredQuizRecord {
  bestScore: number;
  total: number;
  accuracy: number;
  bestTimeSec: number;
  xpEarned: number;
  attempts: number;
}

export function getQuizRecord(
  lang: number,
  quizId: number,
): StoredQuizRecord | null {
  try {
    const raw = localStorage.getItem(`quizRecord_${lang}_${quizId}`);
    return raw ? (JSON.parse(raw) as StoredQuizRecord) : null;
  } catch {
    return null;
  }
}

export function saveQuizRecord(
  lang: number,
  quizId: number,
  score: number,
  total: number,
  timeSec: number,
  xpReward: number,
): StoredQuizRecord {
  const prev = getQuizRecord(lang, quizId);
  const accuracy = Math.round((score / Math.max(1, total)) * 100);
  const earned = Math.round((score / Math.max(1, total)) * xpReward);
  const next: StoredQuizRecord = {
    bestScore: Math.max(prev?.bestScore ?? 0, score),
    total,
    accuracy: Math.max(prev?.accuracy ?? 0, accuracy),
    bestTimeSec:
      prev && prev.bestTimeSec > 0
        ? Math.min(prev.bestTimeSec, timeSec)
        : timeSec,
    xpEarned: (prev?.xpEarned ?? 0) + earned,
    attempts: (prev?.attempts ?? 0) + 1,
  };
  localStorage.setItem(`quizRecord_${lang}_${quizId}`, JSON.stringify(next));
  // Keep legacy dashboard key synced!
  localStorage.setItem("score" + lang, `${score} / ${total}`);
  void apiSaveQuizAttempt({
    quiz_key: `quiz_${quizId}`,
    lang_index: lang,
    score,
    total_questions: total,
  }).catch(() => {});
  return next;
}
