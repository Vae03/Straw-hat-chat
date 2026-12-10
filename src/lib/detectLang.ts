// Einfache Spracherkennung für eine Chat-Nachricht (für die Antwortsprache der KI).
// Gibt null zurück, wenn die Nachricht keine klare Sprache hat (z. B. nur "Zoro?").

type Code = "de" | "en" | "es" | "fr" | "it" | "pt" | "pl" | "tr" | "ja";

const WORDS: Record<Exclude<Code, "ja">, string[]> = {
  de: ["der", "die", "das", "und", "ist", "nicht", "ich", "du", "wer", "was", "wie", "warum", "wann", "mein", "meine", "ein", "eine", "mit", "auf", "von", "zu", "hat", "sind", "bin", "gibt", "welche", "welcher", "schon", "auch", "noch", "erklär", "erkläre", "lieblingsfigur", "folge", "kapitel"],
  en: ["the", "and", "is", "a", "an", "are", "who", "what", "how", "why", "when", "my", "you", "i", "of", "to", "in", "does", "do", "did", "which", "was", "has", "have", "favorite", "favourite", "tell", "me", "about", "explain", "episode", "chapter", "strongest"],
  es: ["el", "la", "los", "las", "y", "es", "quién", "quien", "qué", "que", "cómo", "como", "por", "porque", "mi", "un", "una", "con", "del", "son", "cuál", "cual", "está", "favorito", "capítulo", "episodio", "más", "pero"],
  fr: ["le", "la", "les", "et", "est", "qui", "quoi", "comment", "pourquoi", "mon", "ma", "un", "une", "des", "du", "avec", "pour", "sont", "quel", "quelle", "je", "tu", "c'est", "préféré", "chapitre", "épisode", "pas"],
  it: ["il", "lo", "la", "gli", "le", "e", "è", "chi", "cosa", "come", "perché", "mio", "mia", "un", "una", "con", "per", "sono", "quale", "del", "della", "preferito", "capitolo", "episodio", "non"],
  pt: ["o", "a", "os", "as", "e", "é", "quem", "que", "como", "por", "porque", "meu", "minha", "um", "uma", "com", "para", "são", "qual", "do", "da", "não", "você", "favorito", "capítulo", "episódio"],
  pl: ["i", "jest", "kim", "kto", "czym", "jaki", "jaka", "co", "jak", "dlaczego", "mój", "moja", "nie", "to", "się", "na", "w", "z", "czy", "który", "która", "ulubiona", "ulubiony", "rozdział", "odcinek", "najsilniejszy"],
  tr: ["ve", "bir", "bu", "ne", "kim", "nasıl", "neden", "benim", "en", "mi", "mı", "mu", "mü", "için", "ile", "var", "yok", "hangi", "sevdiğim", "bölüm", "kimdir", "nedir"],
};

// Buchstaben, die (fast) nur in einer Sprache vorkommen.
const LETTERS: [RegExp, Code][] = [
  [/[ßäöü]/i, "de"],
  [/[ñ¿¡]/i, "es"],
  [/[ãõ]/i, "pt"],
  [/[łąęśżźćń]/i, "pl"],
  [/[ğşıİ]/, "tr"],
  [/[œæ]|[êîû]/i, "fr"],
];

export function detectLang(text: string, prefer?: string): Code | null {
  if (/[぀-ヿ一-鿿]/.test(text)) return "ja";
  const score: Partial<Record<Code, number>> = {};
  for (const [re, code] of LETTERS) if (re.test(text)) score[code] = (score[code] ?? 0) + 2;
  const words = text.toLowerCase().match(/[\p{L}']+/gu) ?? [];
  for (const w of words)
    for (const [code, list] of Object.entries(WORDS) as [Code, string[]][]) if (list.includes(w)) score[code] = (score[code] ?? 0) + 1;
  const ranked = (Object.entries(score) as [Code, number][]).sort((a, b) => b[1] - a[1]);
  if (ranked.length === 0) return null;
  // Gleichstand: lieber die eingestellte Seitensprache, sonst Englisch vor dem Rest (häufigste Mischsprache).
  const top = ranked.filter(([, n]) => n === ranked[0][1]).map(([c]) => c);
  if (top.length === 1) return top[0];
  if (prefer && (top as string[]).includes(prefer)) return prefer as Code;
  if (top.includes("en")) return "en";
  return null;
}
