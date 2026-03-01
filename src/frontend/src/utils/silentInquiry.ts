// DignitySync Silent Inquiry Mask — rule-based register transformation
// Converts informal/vernacular/code-mixed text to formal academic English

export interface TransformResult {
  formalText: string;
  operations: string[];
  originalText: string;
}

// Hindi/Urdu/Telugu words to strip or replace
const vernacularWords: Record<string, string> = {
  kaise: "how",
  hota: "does",
  hai: "is",
  bhi: "also",
  na: "",
  tum: "you",
  chalo: "come",
  aur: "and",
  yeh: "this",
  ye: "this",
  sir: "",
  mam: "",
  madam: "",
  kya: "what",
  mujhe: "me",
  mera: "my",
  woh: "that",
  isko: "this",
  uska: "its",
  matlab: "meaning",
  samajh: "understand",
  nahi: "not",
  nahin: "not",
  kyun: "why",
  kyunki: "because",
  lekin: "but",
  phir: "then",
  ab: "now",
  jo: "which",
  ka: "of",
  ko: "to",
  me: "in",
  mein: "in",
};

// Informal-to-formal phrase replacements
const phraseReplacements: Array<{
  pattern: RegExp;
  replacement: string;
  operation: string;
}> = [
  {
    pattern: /\bdoubt\b/gi,
    replacement: "require clarification regarding",
    operation:
      "Lexical substitution: 'doubt' → 'require clarification regarding'",
  },
  {
    pattern: /\bworked out\b/gi,
    replacement: "was successful",
    operation: "Rephrasing for precision: 'worked out' → 'was successful'",
  },
  {
    pattern: /\bhaven't been written\b/gi,
    replacement: "have not been documented",
    operation:
      "Passive construction: 'haven't been written' → 'have not been documented'",
  },
  {
    pattern: /\bgoing to\b/gi,
    replacement: "proceeding to",
    operation: "Formality elevation: 'going to' → 'proceeding to'",
  },
  {
    pattern: /\bI think\b/gi,
    replacement: "It is hypothesized that",
    operation:
      "Passive/impersonal construction: 'I think' → 'It is hypothesized that'",
  },
  {
    pattern: /\bresults show\b/gi,
    replacement: "findings indicate",
    operation: "Academic register: 'results show' → 'findings indicate'",
  },
  {
    pattern: /\basked\b/gi,
    replacement: "inquired",
    operation: "Lexical substitution: 'asked' → 'inquired'",
  },
  {
    pattern: /\bgot\b/gi,
    replacement: "obtained",
    operation: "Lexical substitution: 'got' → 'obtained'",
  },
  {
    pattern: /\bget\b/gi,
    replacement: "obtain",
    operation: "Lexical substitution: 'get' → 'obtain'",
  },
  {
    pattern: /\bask\b/gi,
    replacement: "inquire",
    operation: "Lexical substitution: 'ask' → 'inquire'",
  },
  {
    pattern: /\bused\b/gi,
    replacement: "utilized",
    operation: "Formality elevation: 'used' → 'utilized'",
  },
  {
    pattern: /\buse\b/gi,
    replacement: "utilize",
    operation: "Formality elevation: 'use' → 'utilize'",
  },
  {
    pattern: /\bshowed\b/gi,
    replacement: "demonstrated",
    operation: "Lexical substitution: 'showed' → 'demonstrated'",
  },
  {
    pattern: /\bshow\b/gi,
    replacement: "demonstrate",
    operation: "Lexical substitution: 'show' → 'demonstrate'",
  },
  {
    pattern: /\bfind out\b/gi,
    replacement: "determine",
    operation: "Lexical substitution: 'find out' → 'determine'",
  },
  {
    pattern: /\blook at\b/gi,
    replacement: "examine",
    operation: "Lexical substitution: 'look at' → 'examine'",
  },
  {
    pattern: /\bput\b/gi,
    replacement: "place",
    operation: "Lexical substitution: 'put' → 'place'",
  },
  {
    pattern: /\bneed to\b/gi,
    replacement: "it is necessary to",
    operation: "Impersonal construction: 'need to' → 'it is necessary to'",
  },
  {
    pattern: /\bdon't understand\b/gi,
    replacement: "do not comprehend",
    operation: "Contraction expansion + lexical substitution",
  },
  {
    pattern: /\bcan't\b/gi,
    replacement: "cannot",
    operation: "Contraction expansion: 'can't' → 'cannot'",
  },
  {
    pattern: /\bwon't\b/gi,
    replacement: "will not",
    operation: "Contraction expansion",
  },
  {
    pattern: /\bdon't\b/gi,
    replacement: "do not",
    operation: "Contraction expansion",
  },
  {
    pattern: /\bdoesn't\b/gi,
    replacement: "does not",
    operation: "Contraction expansion",
  },
  {
    pattern: /\bisn't\b/gi,
    replacement: "is not",
    operation: "Contraction expansion",
  },
  {
    pattern: /\baren't\b/gi,
    replacement: "are not",
    operation: "Contraction expansion",
  },
  {
    pattern: /\bwasn't\b/gi,
    replacement: "was not",
    operation: "Contraction expansion",
  },
  {
    pattern: /\bI'm\b/gi,
    replacement: "I am",
    operation: "Contraction expansion",
  },
  {
    pattern: /\bI've\b/gi,
    replacement: "I have",
    operation: "Contraction expansion",
  },
  {
    pattern: /\bit's\b/gi,
    replacement: "it is",
    operation: "Contraction expansion",
  },
  {
    pattern: /\bstuff\b/gi,
    replacement: "material",
    operation: "Informal-to-formal: 'stuff' → 'material'",
  },
  {
    pattern: /\bthings\b/gi,
    replacement: "elements",
    operation: "Informal-to-formal: 'things' → 'elements'",
  },
  {
    pattern: /\bkind of\b/gi,
    replacement: "somewhat",
    operation: "Informal-to-formal: 'kind of' → 'somewhat'",
  },
  {
    pattern: /\bsort of\b/gi,
    replacement: "relatively",
    operation: "Informal-to-formal: 'sort of' → 'relatively'",
  },
  {
    pattern: /\ba lot of\b/gi,
    replacement: "a considerable number of",
    operation: "Formality elevation: 'a lot of' → 'a considerable number of'",
  },
  {
    pattern: /\bbig\b/gi,
    replacement: "significant",
    operation: "Formality elevation: 'big' → 'significant'",
  },
];

function stripVernacularWords(text: string, ops: string[]): string {
  let result = text;
  let stripped: string[] = [];

  for (const [word, replacement] of Object.entries(vernacularWords)) {
    const pattern = new RegExp(`\\b${word}\\b`, "gi");
    if (pattern.test(result)) {
      stripped.push(word);
      result = result.replace(new RegExp(`\\b${word}\\b`, "gi"), replacement);
    }
  }

  if (stripped.length > 0) {
    ops.push(
      `Code-mixed normalization: vernacular words [${stripped.join(", ")}] removed/translated`,
    );
  }

  // Clean up multiple spaces
  result = result.replace(/\s+/g, " ").trim();

  return result;
}

function applyPhraseReplacements(text: string, ops: string[]): string {
  let result = text;
  for (const { pattern, replacement, operation } of phraseReplacements) {
    const testPattern = new RegExp(pattern.source, pattern.flags);
    if (testPattern.test(result)) {
      result = result.replace(pattern, replacement);
      ops.push(operation);
    }
  }
  return result;
}

function formalizeFirstPerson(text: string, ops: string[]): string {
  let result = text;
  let changed = false;

  // "I have a doubt" → "Clarification is required"
  const iHaveDoubt = /\bI\s+have\s+a?\s*(doubt|question|query)\b/gi;
  if (iHaveDoubt.test(result)) {
    result = result.replace(iHaveDoubt, "Clarification is required");
    changed = true;
  }

  // "I want to know" → "It would be appreciated to understand"
  const iWantToKnow = /\bI\s+want\s+to\s+know\b/gi;
  if (iWantToKnow.test(result)) {
    result = result.replace(
      iWantToKnow,
      "It would be appreciated to understand",
    );
    changed = true;
  }

  // "I am going" → "One is proceeding"
  const iAmGoing = /\bI\s+am\s+going\b/gi;
  if (iAmGoing.test(result)) {
    result = result.replace(iAmGoing, "I am proceeding");
    changed = true;
  }

  if (changed) {
    ops.push(
      "First-person reformulation: personal pronoun constructions transformed to impersonal/formal register",
    );
  }

  return result;
}

function ensureProperCapitalization(text: string): string {
  if (!text) return text;
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function ensureSentenceEnding(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) return trimmed;
  if (!/[.!?]$/.test(trimmed)) {
    return `${trimmed}.`;
  }
  return trimmed;
}

export function transformToFormal(input: string): TransformResult {
  if (!input.trim()) {
    return { formalText: "", operations: [], originalText: input };
  }

  const operations: string[] = [];
  let text = input.trim();

  // Step 1: Strip vernacular/code-mixed words
  text = stripVernacularWords(text, operations);

  // Step 2: First-person reformulation
  text = formalizeFirstPerson(text, operations);

  // Step 3: Apply phrase replacements
  text = applyPhraseReplacements(text, operations);

  // Step 4: Final cleanup
  text = ensureProperCapitalization(text);
  text = ensureSentenceEnding(text);
  text = text.replace(/\s+/g, " ").trim();

  // If no transformations applied, still improve capitalization
  if (operations.length === 0) {
    operations.push(
      "Standard formalization: grammar and punctuation normalization applied",
    );
  }

  return {
    formalText: text,
    operations,
    originalText: input,
  };
}
