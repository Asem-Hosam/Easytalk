import { turkishDialogues } from "@/data";
import {
  Briefcase,
  Coffee,
  MessageSquare,
  Plane,
  ShoppingBag,
  Sun,
  type LucideIcon,
} from "lucide-react";
import { dialogue } from "@/data";

export type SkillCategory =
  "Everyday Life" | "Travel" | "Business" | "Social Conversations";

export interface TutorScenario {
  id: number;
  key: string;
  title: string;
  shortLabel: string;
  category: SkillCategory;
  featured?: boolean;
  avatarBg: string;
  avatarColor: string;
  role: string;
  icon: LucideIcon;
  intro: (languageName: string) => string;
  scripts: {
    en: string[];
    es: string[];
    fr: string[];
    tr: string[];
    de: string[];
    ar: string[];
  };
}

export const TUTOR_SCENARIOS: TutorScenario[] = [
  {
    id: 0,
    key: "coffee",
    title: "Ordering Coffee",
    shortLabel: "Coffee",
    category: "Everyday Life",
    avatarBg: "rgba(245, 158, 11, 0.14)",
    avatarColor: "#d97706",
    role: "Barista",
    icon: Coffee,
    intro: (lang) =>
      `I’ll be your barista. Try ordering your favorite drink in ${lang}.`,
    scripts: {
      en: [
        "Hi there! What would you like to drink?",
        "I’d like a latte, please.",
        "What size would you like?",
        "A small one, please.",
        "Would you like anything else?",
        "That’s all, thank you.",
      ],
      es: [
        "¡Hola! ¿Qué te gustaría beber?",
        "Un café con leche, por favor.",
        "¿De qué tamaño?",
        "Pequeño, por favor.",
        "¿Algo más?",
        "Eso es todo, gracias.",
      ],
      fr: [
        "Bonjour ! Que voulez-vous boire ?",
        "Un café au lait, s’il vous plaît.",
        "Quelle taille ?",
        "Un petit, merci.",
        "Autre chose ?",
        "Ce sera tout, merci.",
      ],
      tr: turkishDialogues[0],
      de: [
        "Hallo! Was möchten Sie trinken?",
        "Einen Milchkaffee, bitte.",
        "Welche Größe?",
        "Einen kleinen, bitte.",
        "Sonst noch etwas?",
        "Das ist alles, danke.",
      ],
      ar: [
        "مرحباً! ماذا تحب أن تشرب؟",
        "أريد لاتيه، من فضلك.",
        "ما الحجم الذي تريده؟",
        "حجم صغير، من فضلك.",
        "هل تريد أي شيء آخر؟",
        "هذا كل شيء، شكراً لك.",
      ],
    },
  },
  {
    id: 1,
    key: "travel",
    title: "Travel",
    shortLabel: "Travel",
    category: "Travel",
    featured: true,
    avatarBg: "rgba(14, 165, 233, 0.14)",
    avatarColor: "#0284c7",
    role: "Check-in Agent",
    icon: Plane,
    intro: (lang) =>
      `I’ll be at the airport counter. Practice checking in for your flight in ${lang}.`,
    scripts: {
      en: [
        "Where are you flying today?",
        "I’m flying to London.",
        "May I see your passport?",
        "Here you go.",
        "Do you have any luggage?",
        "Just a small bag.",
      ],
      es: [
        "¿Adónde vuela hoy?",
        "Voy a Londres.",
        "¿Me permite ver su pasaporte?",
        "Aquí tiene.",
        "¿Tiene equipaje?",
        "Solo una bolsa pequeña.",
      ],
      fr: [
        "Où allez-vous ?",
        "Je vais à Londres.",
        "Votre passeport, s’il vous plaît ?",
        "Le voici.",
        "Vous avez des bagages ?",
        "Juste un petit sac.",
      ],
      tr: turkishDialogues[1],
      de: [
        "Wohin fliegen Sie heute?",
        "Ich fliege nach London.",
        "Darf ich Ihren Reisepass sehen?",
        "Bitte schön.",
        "Haben Sie Gepäck?",
        "Nur eine kleine Tasche.",
      ],
      ar: [
        "إلى أين تسافر اليوم؟",
        "أنا مسافر إلى لندن.",
        "هل يمكنني رؤية جواز سفرك؟",
        "تفضل.",
        "هل لديك أي حقائب؟",
        "فقط حقيبة صغيرة.",
      ],
    },
  },
  {
    id: 2,
    key: "interview",
    title: "Job Interview",
    shortLabel: "Interview",
    category: "Business",
    avatarBg: "rgba(99, 102, 241, 0.14)",
    avatarColor: "#4f46e5",
    role: "Interviewer",
    icon: Briefcase,
    intro: (lang) =>
      `Let’s rehearse a friendly interview. Answer naturally in ${lang}.`,
    scripts: {
      en: [
        "Tell me about yourself.",
        "I work in design.",
        "What are your strengths?",
        "I communicate well.",
        "When can you start?",
        "I can start on Monday.",
      ],
      es: [
        "Hábleme de usted.",
        "Trabajo en diseño.",
        "¿Cuáles son sus puntos fuertes?",
        "Me comunico bien.",
        "¿Cuándo puede empezar?",
        "Puedo empezar el lunes.",
      ],
      fr: [
        "Parlez-moi de vous.",
        "Je travaille dans le design.",
        "Quels sont vos points forts ?",
        "Je communique bien.",
        "Quand pouvez-vous commencer ?",
        "Je peux commencer lundi.",
      ],
      tr: turkishDialogues[2],
      de: [
        "Erzählen Sie mir von sich.",
        "Ich arbeite im Designbereich.",
        "Was sind Ihre Stärken?",
        "Ich kommuniziere gut.",
        "Wann können Sie anfangen?",
        "Am Montag.",
      ],
      ar: [
        "حدثني عن نفسك.",
        "أعمل في مجال التصميم.",
        "ما هي نقاط قوتك؟",
        "أتواصل بشكل جيد.",
        "متى يمكنك البدء؟",
        "يمكنني البدء يوم الإثنين.",
      ],
    },
  },
  {
    id: 3,
    key: "free",
    title: "Free Conversation",
    shortLabel: "Daily Chat",
    category: "Social Conversations",
    featured: true,
    avatarBg: "rgba(16, 185, 129, 0.14)",
    avatarColor: "#059669",
    role: "Language Partner",
    icon: MessageSquare,
    intro: (lang) =>
      `Talk about anything on your mind. I’ll keep the conversation flowing in ${lang}.`,
    scripts: {
      en: [
        "Hey! How’s your day going so far?",
        "It’s going great, thanks for asking!",
        "What have you been up to today?",
        "I worked a bit and went for a walk.",
        "That sounds relaxing. Any plans for tonight?",
        "I’m planning to cook dinner and read.",
      ],
      es: [
        "¡Hola! ¿Cómo va tu día hasta ahora?",
        "Va muy bien, ¡gracias por preguntar!",
        "¿Qué has estado haciendo hoy?",
        "Trabajé un poco y salí a caminar.",
        "Suena relajante. ¿Algún plan para esta noche?",
        "Planeo cocinar la cena y leer.",
      ],
      fr: [
        "Salut ! Comment se passe ta journée jusqu’ici ?",
        "Ça va très bien, merci de demander !",
        "Qu’as-tu fait aujourd’hui ?",
        "J’ai un peu travaillé et je suis allé marcher.",
        "Ça a l’air relaxant. Des plans pour ce soir ?",
        "Je prévois de cuisiner le dîner et de lire.",
      ],
      tr: [
        "Selam! Günün nasıl geçiyor?",
        "Harika, sorduğun için teşekkürler!",
        "Bugün neler yaptın?",
        "Biraz çalıştım ve yürüyüşe çıktım.",
        "Kulağa güzel geliyor. Bu akşam planın var mı?",
        "Akşam yemeği yapıp kitap okumayı planlıyorum.",
      ],
      de: [
        "Hallo! Wie läuft dein Tag bisher?",
        "Es läuft super, danke der Nachfrage!",
        "Was hast du heute so gemacht?",
        "Ich habe etwas gearbeitet und bin spazieren gegangen.",
        "Das klingt entspannend. Pläne für heute Abend?",
        "Ich möchte Abendessen kochen und lesen.",
      ],
      ar: [
        "مرحباً! كيف يسير يومك حتى الآن؟",
        "يسير بشكل رائع، شكراً لسؤالك!",
        "ماذا فعلت اليوم؟",
        "عملت قليلاً وخرجت للمشي.",
        "يبدو مريحاً. هل لديك خطط لليلة؟",
        "أخطط لطبخ العشاء والقراءة.",
      ],
    },
  },
  {
    id: 4,
    key: "shopping",
    title: "Shopping",
    shortLabel: "Shopping",
    category: "Social Conversations",
    featured: true,
    avatarBg: "rgba(236, 72, 153, 0.14)",
    avatarColor: "#db2777",
    role: "Shop Assistant",
    icon: ShoppingBag,
    intro: (lang) =>
      `I’ll help you find what you need at the store. Practice asking in ${lang}.`,
    scripts: {
      en: [
        "Welcome! Can I help you find anything?",
        "Yes, I’m looking for a jacket.",
        "What size do you usually wear?",
        "I usually wear a medium.",
        "Here’s a great one. Would you like to try it on?",
        "Yes, please. Where is the fitting room?",
      ],
      es: [
        "¡Bienvenido! ¿Puedo ayudarle a encontrar algo?",
        "Sí, estoy buscando una chaqueta.",
        "¿Qué talla usa normalmente?",
        "Normalmente uso la talla mediana.",
        "Aquí tiene una muy buena. ¿Le gustaría probársela?",
        "Sí, por favor. ¿Dónde está el probador?",
      ],
      fr: [
        "Bienvenue ! Puis-je vous aider à trouver quelque chose ?",
        "Oui, je cherche une veste.",
        "Quelle taille portez-vous habituellement ?",
        "Je porte habituellement du M.",
        "En voici une très belle. Voulez-vous l’essayer ?",
        "Oui, s’il vous plaît. Où est la cabine d’essayage ?",
      ],
      tr: [
        "Hoş geldiniz! Yardımcı olabilir miyim?",
        "Evet, bir ceket arıyorum.",
        "Genelde hangi bedeni giyiyorsunuz?",
        "Genelde orta beden giyiyorum.",
        "İşte güzel bir ceket. Denemek ister misiniz?",
        "Evet, lütfen. Deneme kabini nerede?",
      ],
      de: [
        "Willkommen! Kann ich Ihnen helfen, etwas zu finden?",
        "Ja, ich suche eine Jacke.",
        "Welche Größe tragen Sie normalerweise?",
        "Ich trage normalerweise M.",
        "Hier ist eine tolle. Möchten Sie sie anprobieren?",
        "Ja, bitte. Wo ist die Umkleidekabine?",
      ],
      ar: [
        "أهلاً بك! هل يمكنني مساعدتك في إيجاد شيء؟",
        "نعم، أبحث عن سترة.",
        "ما المقاس الذي ترتديه عادة؟",
        "أرتدي عادة مقاس متوسط.",
        "هذه واحدة رائعة. هل تود تجربتها؟",
        "نعم من فضلك. أين غرفة القياس؟",
      ],
    },
  },
  {
    id: 5,
    key: "daily",
    title: "Daily Life",
    shortLabel: "Daily Life",
    category: "Everyday Life",
    avatarBg: "rgba(139, 92, 246, 0.14)",
    avatarColor: "#7c3aed",
    role: "Neighbor",
    icon: Sun,
    intro: (lang) =>
      `Practice casual everyday small talk in ${lang} as if we just met.`,
    scripts: {
      en: [
        "Good morning! Lovely weather today, isn’t it?",
        "Yes, it’s sunny and warm!",
        "Are you heading to work now?",
        "Actually, I’m going to the gym first.",
        "Nice! Have a great workout.",
        "Thank you! See you later.",
      ],
      es: [
        "¡Buenos días! Hace un tiempo precioso hoy, ¿verdad?",
        "¡Sí, está soleado y cálido!",
        "¿Vas al trabajo ahora?",
        "En realidad, voy al gimnasio primero.",
        "¡Qué bien! Que tengas un buen entrenamiento.",
        "¡Gracias! Hasta luego.",
      ],
      fr: [
        "Bonjour ! Il fait un temps magnifique aujourd’hui, non ?",
        "Oui, il fait beau et chaud !",
        "Vous allez au travail maintenant ?",
        "En fait, je vais d’abord à la salle de sport.",
        "Super ! Bon entraînement.",
        "Merci ! À plus tard.",
      ],
      tr: [
        "Günaydın! Hava bugün çok güzel, değil mi?",
        "Evet, güneşli ve sıcak!",
        "Şimdi işe mi gidiyorsun?",
        "Aslında önce spor salonuna gidiyorum.",
        "Güzel! İyi antrenmanlar.",
        "Teşekkürler! Sonra görüşürüz.",
      ],
      de: [
        "Guten Morgen! Schönes Wetter heute, oder?",
        "Ja, es ist sonnig und warm!",
        "Gehst du jetzt zur Arbeit?",
        "Eigentlich gehe ich zuerst ins Fitnessstudio.",
        "Super! Viel Spaß beim Training.",
        "Danke! Bis später.",
      ],
      ar: [
        "صباح الخير! الطقس جميل اليوم، أليس كذلك؟",
        "نعم، الجو مشمس ودافئ!",
        "هل أنت ذاهب إلى العمل الآن؟",
        "في الواقع، سأذهب إلى النادي الرياضي أولاً.",
        "رائع! تمريناً موفقاً.",
        "شكراً لك! أراك لاحقاً.",
      ],
    },
  },
];

type ScriptLang = "en" | "es" | "fr" | "de" | "tr" | "ar";

function toTargetKey(lang: number): ScriptLang {
  if (lang === 6) return "es";
  if (lang === 7) return "fr";
  if (lang === 8) return "de";
  if (lang === 9) return "tr";
  return "en";
}

function toNativeKey(nativeLang: number): ScriptLang {
  if (nativeLang === 1) return "ar";
  if (nativeLang === 2) return "es";
  if (nativeLang === 3) return "fr";
  if (nativeLang === 4) return "de";
  if (nativeLang === 5) return "tr";
  return "en";
}

export function getScenarioDialogue(
  scenarioId: number,
  lang: number,
  nativeLang: number,
) {
  if (scenarioId <= 2) {
    const base = dialogue(lang, scenarioId, nativeLang);
    return {
      script: base.script,
      translation: base.translation,
      scenario: TUTOR_SCENARIOS[scenarioId],
    };
  }
  const scenario =
    TUTOR_SCENARIOS.find((s) => s.id === scenarioId) ?? TUTOR_SCENARIOS[0];
  const tKey = toTargetKey(lang);
  const nKey = toNativeKey(nativeLang);
  return {
    script: scenario.scripts[tKey],
    translation: scenario.scripts[nKey],
    scenario,
  };
}
