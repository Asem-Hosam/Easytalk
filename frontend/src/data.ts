export const countries = [
  "gb",
  "us",
  "au",
  "ca",
  "ie",
  "nz",
  "es",
  "fr",
  "de",
  "tr",
];
export const names = [
  "English (UK)",
  "English (US)",
  "English (Australia)",
  "English (Canada)",
  "English (Ireland)",
  "English (NZ)",
  "Spanish",
  "French",
  "German",
  "Turkish",
];
export const locales = [
  "en-GB",
  "en-US",
  "en-AU",
  "en-CA",
  "en-IE",
  "en-NZ",
  "es-ES",
  "fr-FR",
  "de-DE",
  "tr-TR",
];
export const levels = ["Beginner", "Intermediate", "Advanced"];
export const skills = ["Speaking", "Listening", "Vocabulary", "Grammar"];
export const topics = [
  "Ordering coffee",
  "At the airport",
  "Job interview",
  "Café requests",
  "Travel plans",
  "At work",
];
export const lines = [
  [
    "Hi there! What would you like to drink?",
    "I’d like a latte, please.",
    "What size would you like?",
    "A small one, please.",
    "Would you like anything else?",
    "That’s all, thank you.",
  ],
  [
    "Where are you flying today?",
    "I’m flying to London.",
    "May I see your passport?",
    "Here you go.",
    "Do you have any luggage?",
    "Just a small bag.",
  ],
  [
    "Tell me about yourself.",
    "I work in design.",
    "What are your strengths?",
    "I communicate well.",
    "When can you start?",
    "I can start on Monday.",
  ],
  [
    "¡Hola! ¿Qué te gustaría beber?",
    "Un café con leche, por favor.",
    "¿De qué tamaño?",
    "Pequeño, por favor.",
    "¿Algo más?",
    "Eso es todo, gracias.",
  ],
  [
    "Où allez-vous ?",
    "Je vais à Londres.",
    "Votre passeport, s’il vous plaît ?",
    "Le voici.",
    "Vous avez des bagages ?",
    "Juste un petit sac.",
  ],
  [
    "Erzählen Sie mir von sich.",
    "Ich arbeite im Designbereich.",
    "Was sind Ihre Stärken?",
    "Ich kommuniziere gut.",
    "Wann können Sie anfangen?",
    "Am Montag.",
  ],
];
export const turkishDialogues = [
  [
    "Merhaba! Ne içmek istersiniz?",
    "Bir latte istiyorum, lütfen.",
    "Hangi boy olsun?",
    "Küçük boy, lütfen.",
    "Başka bir şey ister misiniz?",
    "Hepsi bu, teşekkürler.",
  ],
  [
    "Bugün nereye uçuyorsunuz?",
    "Londra’ya uçuyorum.",
    "Pasaportunuzu görebilir miyim?",
    "Buyurun.",
    "Bagajınız var mı?",
    "Sadece küçük bir çantam var.",
  ],
  [
    "Bana kendinizden bahsedin.",
    "Tasarım alanında çalışıyorum.",
    "Güçlü yönleriniz neler?",
    "İyi iletişim kurarım.",
    "Ne zaman başlayabilirsiniz?",
    "Pazartesi başlayabilirim.",
  ],
];
const translations = [
  [
    lines[3],
    [
      "¿Adónde vuela hoy?",
      "Voy a Londres.",
      "¿Me permite ver su pasaporte?",
      "Aquí tiene.",
      "¿Tiene equipaje?",
      "Solo una bolsa pequeña.",
    ],
    [
      "Hábleme de usted.",
      "Trabajo en diseño.",
      "¿Cuáles son sus puntos fuertes?",
      "Me comunico bien.",
      "¿Cuándo puede empezar?",
      "Puedo empezar el lunes.",
    ],
  ],
  [
    [
      "Bonjour ! Que voulez-vous boire ?",
      "Un café au lait, s’il vous plaît.",
      "Quelle taille ?",
      "Un petit, merci.",
      "Autre chose ?",
      "Ce sera tout, merci.",
    ],
    lines[4],
    [
      "Parlez-moi de vous.",
      "Je travaille dans le design.",
      "Quels sont vos points forts ?",
      "Je communique bien.",
      "Quand pouvez-vous commencer ?",
      "Je peux commencer lundi.",
    ],
  ],
  [
    [
      "Hallo! Was möchten Sie trinken?",
      "Einen Milchkaffee, bitte.",
      "Welche Größe?",
      "Einen kleinen, bitte.",
      "Sonst noch etwas?",
      "Das ist alles, danke.",
    ],
    [
      "Wohin fliegen Sie heute?",
      "Ich fliege nach London.",
      "Darf ich Ihren Reisepass sehen?",
      "Bitte schön.",
      "Haben Sie Gepäck?",
      "Nur eine kleine Tasche.",
    ],
    lines[5],
  ],
  turkishDialogues,
];
export const nativeLanguages = [
  { id: 0, name: "English", nativeName: "English", flag: "us" },
  { id: 1, name: "Arabic", nativeName: "العربية", flag: "eg" },
  { id: 2, name: "Spanish", nativeName: "Español", flag: "es" },
  { id: 3, name: "French", nativeName: "Français", flag: "fr" },
  { id: 4, name: "German", nativeName: "Deutsch", flag: "de" },
  { id: 5, name: "Turkish", nativeName: "Türkçe", flag: "tr" },
] as const;
export const scenarioRoles = [
  ["Barista", "You"],
  ["Check-in Agent", "You"],
  ["Interviewer", "You"],
] as const;
const arabicTranslations = [
  [
    "مرحباً! ماذا تحب أن تشرب؟",
    "أريد لاتيه، من فضلك.",
    "ما الحجم الذي تريده؟",
    "حجم صغير، من فضلك.",
    "هل تريد أي شيء آخر؟",
    "هذا كل شيء، شكراً لك.",
  ],
  [
    "إلى أين تسافر اليوم؟",
    "أنا مسافر إلى لندن.",
    "هل يمكنني رؤية جواز سفرك؟",
    "تفضل.",
    "هل لديك أي حقائب؟",
    "فقط حقيبة صغيرة.",
  ],
  [
    "حدثني عن نفسك.",
    "أعمل في مجال التصميم.",
    "ما هي نقاط قوتك؟",
    "أتواصل بشكل جيد.",
    "متى يمكنك البدء؟",
    "يمكنني البدء يوم الإثنين.",
  ],
];
const englishNotes = [
  [
    "Friendly greeting & taking your order",
    "Polite way to order a drink",
    "Asking for size preference",
    "Short natural reply for size",
    "Checking if you need anything else",
    "Polite way to finish an order",
  ],
  [
    "Asking your destination at check-in",
    "Stating where you are flying",
    "Polite request for your document",
    "Natural phrase when handing something over",
    "Asking about checked or carry-on bags",
    "Explaining you only have a carry-on",
  ],
  [
    "Common opening interview question",
    "Briefly stating your profession",
    "Asking about your top skills",
    "Highlighting a soft skill clearly",
    "Asking about your availability",
    "Giving a clear start date",
  ],
];
export function dialogue(lang: number, topic: number, nativeLang = 0) {
  const i = Number.isInteger(topic) && topic >= 0 ? topic % 3 : 0;
  const english = lines[i];
  const targetScript =
    lang < 6 ? english : translations[Math.max(0, lang - 6)][i];

  let translation: string[];
  if (nativeLang === 1) {
    translation = arabicTranslations[i];
  } else if (nativeLang === 2) {
    translation = lang === 6 ? english : translations[0][i];
  } else if (nativeLang === 3) {
    translation = lang === 7 ? english : translations[1][i];
  } else if (nativeLang === 5) {
    translation = lang === 9 ? english : turkishDialogues[i];
  } else if (nativeLang === 4) {
    translation = lang === 8 ? english : translations[2][i];
  } else {
    // Native English speaker: show English translation for non-English, or helpful context notes for English
    translation = lang < 6 ? englishNotes[i] : english;
  }

  return {
    script: targetScript,
    translation,
    topic: topics[i],
    roles: scenarioRoles[i],
  };
}

export type QuizQuestion =
  | {
      type: "pairs";
      prompt: string;
      pairs: { target: string; native: string }[];
    }
  | {
      type: "meaning";
      prompt: string;
      word: string;
      options: string[];
      answer: string;
    }
  | {
      type: "listen_tiles";
      prompt: string;
      audioText: string;
      meaning: string;
      answerTokens: string[];
      bank: string[];
    }
  | {
      type: "translate_tiles";
      prompt: string;
      sourceText: string;
      answerTokens: string[];
      bank: string[];
    }
  | {
      type: "fill_blank";
      prompt: string;
      audioText: string;
      before: string;
      after: string;
      answer: string;
      accents: string[];
    };

type LangKey = "en" | "es" | "fr" | "de" | "tr" | "ar";

const vocabBank: Record<
  LangKey,
  {
    coffee: [string, string, string, string];
    thankYou: string;
    teaOrCoffee: string;
    teaWithSugar: string;
    distractors: string[];
  }
> = {
  en: {
    coffee: ["coffee", "bread", "tea", "water"],
    thankYou: "thank you",
    teaOrCoffee: "a tea or a coffee",
    teaWithSugar: "a tea with sugar",
    distractors: ["milk", "sandwich", "please"],
  },
  es: {
    coffee: ["café", "pan", "té", "agua"],
    thankYou: "gracias",
    teaOrCoffee: "un té o un café",
    teaWithSugar: "un té con azúcar",
    distractors: ["leche", "helado", "por favor"],
  },
  fr: {
    coffee: ["café", "pain", "thé", "eau"],
    thankYou: "merci",
    teaOrCoffee: "un thé ou un café",
    teaWithSugar: "un thé avec du sucre",
    distractors: ["lait", "glace", "s'il vous plaît"],
  },
  tr: {
    coffee: ["kahve", "ekmek", "çay", "su"],
    thankYou: "teşekkür ederim",
    teaOrCoffee: "çay mı kahve mi",
    teaWithSugar: "şekerli bir çay",
    distractors: ["süt", "sandviç", "lütfen"],
  },
  de: {
    coffee: ["Kaffee", "Brot", "Tee", "Wasser"],
    thankYou: "danke",
    teaOrCoffee: "ein Tee oder ein Kaffee",
    teaWithSugar: "ein Tee mit Zucker",
    distractors: ["Milch", "Eis", "bitte"],
  },
  ar: {
    coffee: ["قهوة", "خبز", "شاي", "ماء"],
    thankYou: "شكراً",
    teaOrCoffee: "شاي أم قهوة",
    teaWithSugar: "شاي مع سكر",
    distractors: ["حليب", "ساندويتش", "من فضلك"],
  },
};

function targetKey(lang: number): LangKey {
  if (lang === 6) return "es";
  if (lang === 7) return "fr";
  if (lang === 8) return "de";
  if (lang === 9) return "tr";
  return "en";
}

function nativeKey(nativeLang: number): LangKey {
  if (nativeLang === 1) return "ar";
  if (nativeLang === 2) return "es";
  if (nativeLang === 3) return "fr";
  if (nativeLang === 4) return "de";
  if (nativeLang === 5) return "tr";
  return "en";
}

export function getQuizSet(
  targetLang: number,
  nativeLang: number,
  topicId: number,
): QuizQuestion[] {
  const tKey = targetKey(targetLang);
  const nKeyRaw = nativeKey(nativeLang);
  // Avoid identical source/target language if both are English
  const nKey: LangKey = nKeyRaw === tKey ? "ar" : nKeyRaw;

  const tData = vocabBank[tKey];
  const nData = vocabBank[nKey];
  const { script, translation } = dialogue(targetLang, topicId, nativeLang);

  const pairs = tData.coffee.map((w, idx) => ({
    target: w,
    native: nData.coffee[idx],
  }));

  const q1: QuizQuestion = {
    type: "pairs",
    prompt: "Select the matching pairs",
    pairs,
  };

  const q2: QuizQuestion = {
    type: "meaning",
    prompt: "Select the correct meaning",
    word: nData.thankYou,
    options: [tData.distractors[0], tData.coffee[0], tData.thankYou],
    answer: tData.thankYou,
  };

  const listenSentence = script[1].replace(/[.!?؟]/g, "");
  const listenTokens = listenSentence.split(" ");
  const q3: QuizQuestion = {
    type: "listen_tiles",
    prompt: "Tap what you hear",
    audioText: script[1],
    meaning: translation[1],
    answerTokens: listenTokens,
    bank: [...listenTokens, tData.distractors[1], tData.distractors[2]].sort(
      (a, b) => a.localeCompare(b),
    ),
  };

  const targetSentence = tData.teaWithSugar;
  const targetTokens = targetSentence.split(" ");
  const targetName = names[targetLang]?.split(" ")[0] ?? "Target";
  const q4: QuizQuestion = {
    type: "translate_tiles",
    prompt: `Write this in ${targetName}`,
    sourceText: nData.teaWithSugar,
    answerTokens: targetTokens,
    bank: [...targetTokens, tData.distractors[0], tData.coffee[1]].sort(
      (a, b) => a.localeCompare(b),
    ),
  };

  const blankSentence = script[3].replace(/[.!?؟]/g, "");
  const blankParts = blankSentence.split(" ");
  const missingIdx = blankParts.length > 2 ? 1 : 0;
  const missingAnswer = blankParts[missingIdx] ?? blankParts[0];
  const accents =
    tKey === "es"
      ? ["á", "é", "í", "ó", "ú", "ü", "ñ", "¿", "¡"]
      : tKey === "fr"
        ? ["é", "è", "ê", "à", "ç", "ù", "î", "ô"]
        : tKey === "tr"
          ? ["ç", "ğ", "ı", "İ", "ö", "ş", "ü"]
          : tKey === "de"
            ? ["ä", "ö", "ü", "ß"]
            : [];

  const q5: QuizQuestion = {
    type: "fill_blank",
    prompt: "Type the missing word",
    audioText: script[3],
    before: blankParts.slice(0, missingIdx).join(" "),
    after: blankParts.slice(missingIdx + 1).join(" "),
    answer: missingAnswer,
    accents,
  };

  return [q1, q2, q3, q5, q4];
}
