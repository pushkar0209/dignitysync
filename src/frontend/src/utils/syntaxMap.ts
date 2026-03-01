// DignitySync Syntactical Mapping Engine
// Converts English SVO sentences to Telugu SOV cognitive order

export interface SyntaxMapResult {
  original: string;
  subject: string;
  verb: string;
  object: string;
  teluguOrder: string;
  subjectAnnotation: string;
  verbAnnotation: string;
  objectAnnotation: string;
}

// Common English auxiliary + main verbs
const auxiliaries = [
  "is",
  "are",
  "was",
  "were",
  "has",
  "have",
  "had",
  "will",
  "would",
  "can",
  "could",
  "shall",
  "should",
  "may",
  "might",
  "must",
  "do",
  "does",
  "did",
  "being",
  "been",
];

// Common English prepositions (to help identify verb phrases)
const prepositions = [
  "in",
  "on",
  "at",
  "to",
  "for",
  "of",
  "with",
  "by",
  "from",
  "into",
  "about",
  "through",
  "after",
  "before",
  "between",
  "during",
  "under",
  "over",
  "above",
  "below",
];

// Common articles and determiners
const determiners = [
  "the",
  "a",
  "an",
  "this",
  "that",
  "these",
  "those",
  "my",
  "your",
  "his",
  "her",
  "its",
  "our",
  "their",
];

interface ParsedSentence {
  subject: string;
  subjectPhrase: string;
  verb: string;
  verbPhrase: string;
  object: string;
  objectPhrase: string;
  remainder: string;
}

function extractNounPhrase(
  words: string[],
  startIdx: number,
): { phrase: string; endIdx: number } {
  let i = startIdx;
  const phrase: string[] = [];

  // Include determiners and adjectives before the noun
  while (i < words.length) {
    const w = words[i].toLowerCase().replace(/[^a-z]/g, "");
    if (determiners.includes(w)) {
      phrase.push(words[i]);
      i++;
    } else if (auxiliaries.includes(w) || prepositions.includes(w)) {
      break;
    } else {
      phrase.push(words[i]);
      i++;
      // Check if next word is a noun adjunct (compound noun)
      if (i < words.length) {
        const next = words[i].toLowerCase().replace(/[^a-z]/g, "");
        if (
          !auxiliaries.includes(next) &&
          !prepositions.includes(next) &&
          !determiners.includes(next)
        ) {
          // Could be a compound noun — just take one word for simplicity
          break;
        }
      }
      break;
    }
  }

  return { phrase: phrase.join(" "), endIdx: i };
}

function extractVerbPhrase(
  words: string[],
  startIdx: number,
): { phrase: string; endIdx: number; mainVerb: string } {
  let i = startIdx;
  const phrase: string[] = [];
  let mainVerb = "";

  while (i < words.length) {
    const w = words[i].toLowerCase().replace(/[^a-z]/g, "");
    if (auxiliaries.includes(w)) {
      phrase.push(words[i]);
      i++;
    } else if (prepositions.includes(w)) {
      // preposition signals start of object
      break;
    } else {
      // Main verb
      mainVerb = words[i];
      phrase.push(words[i]);
      i++;
      break;
    }
  }

  if (!mainVerb && phrase.length > 0) {
    mainVerb = phrase[phrase.length - 1];
  }

  return { phrase: phrase.join(" "), endIdx: i, mainVerb };
}

export function parseSVO(sentence: string): ParsedSentence | null {
  const cleanSentence = sentence.trim().replace(/[.!?]+$/, "");
  const words = cleanSentence.split(/\s+/).filter(Boolean);

  if (words.length < 2) return null;

  // Extract subject (noun phrase at start)
  const { phrase: subjectPhrase, endIdx: afterSubject } = extractNounPhrase(
    words,
    0,
  );

  if (afterSubject >= words.length) return null;

  // Extract verb phrase
  const {
    phrase: verbPhrase,
    endIdx: afterVerb,
    mainVerb,
  } = extractVerbPhrase(words, afterSubject);

  if (!verbPhrase) return null;

  // Everything after verb is the object
  const objectWords = words.slice(afterVerb);
  const objectPhrase = objectWords.join(" ");

  return {
    subject:
      subjectPhrase
        .split(" ")
        .filter((w) => !determiners.includes(w.toLowerCase()))[0] ||
      subjectPhrase,
    subjectPhrase,
    verb: mainVerb || verbPhrase,
    verbPhrase,
    object:
      objectPhrase
        .split(" ")
        .filter((w) => !determiners.includes(w.toLowerCase()))[0] ||
      objectPhrase,
    objectPhrase,
    remainder: "",
  };
}

export function mapSVOtoSOV(input: string): SyntaxMapResult | null {
  const parsed = parseSVO(input);

  if (!parsed || !parsed.objectPhrase.trim()) {
    // Not a clear SVO sentence, do a simpler demonstration
    const words = input
      .trim()
      .replace(/[.!?]+$/, "")
      .split(/\s+/);
    if (words.length >= 3) {
      return {
        original: input,
        subject: words[0],
        verb: words[1],
        object: words.slice(2).join(" "),
        teluguOrder: `${words[0]} ${words.slice(2).join(" ")} ${words[1]}`,
        subjectAnnotation: "Subject (కర్త — Karta)",
        verbAnnotation: "Verb (క్రియ — Kriya) — moved to end",
        objectAnnotation: "Object (కర్మ — Karma) — moved before verb",
      };
    }
    return null;
  }

  const { subjectPhrase, verbPhrase, objectPhrase } = parsed;

  // SOV order: Subject Object Verb
  const teluguOrder = [subjectPhrase, objectPhrase, verbPhrase]
    .filter(Boolean)
    .join(" ");

  return {
    original: input,
    subject: subjectPhrase,
    verb: verbPhrase,
    object: objectPhrase,
    teluguOrder,
    subjectAnnotation: "Subject (కర్త — Karta)",
    verbAnnotation: "Verb (క్రియ — Kriya) — SOV: verb moves to end",
    objectAnnotation: "Object (కర్మ — Karma) — SOV: object precedes verb",
  };
}

// ─── SOV → SVO mapping (Telugu cognitive → English academic) ──────────────────
export function mapSOVtoSVO(input: string): SyntaxMapResult | null {
  const cleanSentence = input.trim().replace(/[.!?]+$/, "");
  const words = cleanSentence.split(/\s+/).filter(Boolean);

  if (words.length < 3) return null;

  // SOV: first word/phrase = subject, last word = verb, middle = object
  // Simple heuristic: first word is subject, last word is verb, middle is object
  const subject = words[0];
  const verb = words[words.length - 1];
  const objectWords = words.slice(1, words.length - 1);
  const objectPhrase = objectWords.join(" ");

  if (!objectPhrase.trim()) return null;

  // SVO reorder: Subject Verb Object
  const englishOrder = [subject, verb, objectPhrase].filter(Boolean).join(" ");

  return {
    original: input,
    subject,
    verb,
    object: objectPhrase,
    teluguOrder: englishOrder, // repurposed field: reordered SVO output
    subjectAnnotation: "Subject (కర్త — Karta) — retained at start",
    verbAnnotation:
      "Verb (క్రియ — Kriya) — moved from end to after subject (English SVO)",
    objectAnnotation: "Object (కర్మ — Karma) — moved after verb (English SVO)",
  };
}

export const linguisticComparisonData = [
  {
    feature: "Default Word Order",
    english: "Subject → Verb → Object (SVO)",
    telugu: "Subject → Object → Verb (SOV)",
  },
  {
    feature: "Morphological Type",
    english: "Analytical / Positional",
    telugu: "Agglutinative / Inflectional",
  },
  {
    feature: "Adposition Type",
    english: "Prepositions (before noun)",
    telugu: "Postpositions (after noun)",
  },
  {
    feature: "Verb Structure",
    english: "Auxiliary-based tense (will have)",
    telugu: "Root + Tense-Aspect-Person suffixes",
  },
  {
    feature: "Case Marking",
    english: "Rudimentary (position-based)",
    telugu: "Rich (Dative, Accusative, Locative...)",
  },
  {
    feature: "Gender Marking",
    english: "Pronouns only (he/she/it)",
    telugu: "GNP suffixes on verbs",
  },
];
