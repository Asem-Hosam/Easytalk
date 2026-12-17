export type LangKey = "en" | "es" | "fr" | "de" | "tr" | "ar";

export function tKey(lang: number): LangKey {
  if (lang === 6) return "es";
  if (lang === 7) return "fr";
  if (lang === 8) return "de";
  if (lang === 9) return "tr";
  return "en";
}

export const LESSON_WORDS: Record<
  LangKey,
  {
    book: string;
    dog: string;
    coffee: string;
    house: string;
    water: string;
    suitcase: string;
    my: string;
    mySuitcase: string;
    aCoffee: string;
    work: string;
    bread: string;
  }
> = {
  en: {
    book: "book",
    dog: "dog",
    coffee: "coffee",
    house: "house",
    water: "water",
    suitcase: "suitcase",
    my: "my",
    mySuitcase: "my suitcase",
    aCoffee: "a coffee",
    work: "work",
    bread: "bread",
  },
  es: {
    book: "libro",
    dog: "perro",
    coffee: "café",
    house: "casa",
    water: "agua",
    suitcase: "maleta",
    my: "mi",
    mySuitcase: "mi maleta",
    aCoffee: "un café",
    work: "trabajo",
    bread: "pan",
  },
  fr: {
    book: "livre",
    dog: "chien",
    coffee: "café",
    house: "maison",
    water: "eau",
    suitcase: "valise",
    my: "ma",
    mySuitcase: "ma valise",
    aCoffee: "un café",
    work: "travail",
    bread: "pain",
  },
  tr: {
    book: "kitap",
    dog: "köpek",
    coffee: "kahve",
    house: "ev",
    water: "su",
    suitcase: "bavul",
    my: "benim",
    mySuitcase: "benim bavulum",
    aCoffee: "bir kahve",
    work: "iş",
    bread: "ekmek",
  },
  de: {
    book: "Buch",
    dog: "Hund",
    coffee: "Kaffee",
    house: "Haus",
    water: "Wasser",
    suitcase: "Koffer",
    my: "mein",
    mySuitcase: "mein Koffer",
    aCoffee: "ein Kaffee",
    work: "Arbeit",
    bread: "Brot",
  },
  ar: {
    book: "كتاب",
    dog: "كلب",
    coffee: "قهوة",
    house: "منزل",
    water: "ماء",
    suitcase: "حقيبة",
    my: "حقيبتي",
    mySuitcase: "حقيبتي",
    aCoffee: "قهوة",
    work: "عمل",
    bread: "خبز",
  },
};
