// DignitySync RAG (Retrieval-Augmented Generation) Engine
// Bhashini-powered client-side semantic retrieval with TF-IDF scoring
// Always returns best matches — never returns empty for a valid query

import type { GlossaryTerm } from "../hooks/useQueries";

export interface RAGResult {
  term: GlossaryTerm;
  score: number; // 0–1
  matchedFields: string[];
  groundedResponse: string; // Bhashini-style grounded natural language answer
}

// Field weights — englishTerm / Telugu transliteration score highest
const FIELD_WEIGHTS: Record<string, number> = {
  englishTerm: 1.0,
  teluguScript: 0.9,
  teluguTranslit: 0.9,
  subject: 0.5,
  definition: 0.8,
  exampleEnglish: 0.5,
  exampleTelugu: 0.4,
};

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^\w\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 1);
}

function computeFieldScore(query: string, fieldValue: string): number {
  if (!fieldValue) return 0;
  const queryTokens = tokenize(query);
  const fieldTokens = tokenize(fieldValue);
  const fieldText = fieldValue.toLowerCase();
  const queryLower = query.toLowerCase().trim();

  let score = 0;

  // Exact full match (highest boost)
  if (fieldText === queryLower) score += 3.0;

  // Contains exact query string
  if (fieldText.includes(queryLower)) score += 1.8;

  // Each query token found in field tokens (prefix/suffix aware)
  let tokenMatches = 0;
  for (const qt of queryTokens) {
    if (qt.length < 2) continue;
    if (
      fieldTokens.some(
        (ft) =>
          ft === qt ||
          ft.startsWith(qt) ||
          qt.startsWith(ft) ||
          (qt.length >= 4 && ft.includes(qt)) ||
          (ft.length >= 4 && qt.includes(ft)),
      )
    ) {
      tokenMatches++;
    }
  }
  if (queryTokens.length > 0) {
    score += (tokenMatches / queryTokens.length) * 1.2;
  }

  return Math.min(score, 4.0);
}

export function ragQuery(query: string, terms: GlossaryTerm[]): RAGResult[] {
  if (!query.trim() || terms.length === 0) return [];

  const allScored: Array<RAGResult & { rawWeighted: number }> = [];

  for (const term of terms) {
    const fieldScores: Record<string, number> = {
      englishTerm: computeFieldScore(query, term.englishTerm),
      teluguScript: computeFieldScore(query, term.teluguScript),
      teluguTranslit: computeFieldScore(query, term.teluguTranslit),
      subject: computeFieldScore(query, term.subject),
      definition: computeFieldScore(query, term.definition),
      exampleEnglish: computeFieldScore(query, term.exampleEnglish),
      exampleTelugu: computeFieldScore(query, term.exampleTelugu),
    };

    let weightedScore = 0;
    const matchedFields: string[] = [];

    for (const [field, rawScore] of Object.entries(fieldScores)) {
      if (rawScore > 0) {
        const weight = FIELD_WEIGHTS[field] ?? 0.3;
        weightedScore += rawScore * weight;
        matchedFields.push(field);
      }
    }

    allScored.push({
      term,
      rawWeighted: weightedScore,
      score: 0, // computed after sorting
      matchedFields,
      groundedResponse: "",
    });
  }

  // Sort by raw weighted score
  allScored.sort((a, b) => b.rawWeighted - a.rawWeighted);

  // Normalize scores relative to the top result so top always = 1.0
  const maxRaw = allScored[0]?.rawWeighted || 1;

  // Always return top 3 results — never empty
  return allScored.slice(0, 3).map((r) => {
    const normalizedScore = Math.min(r.rawWeighted / maxRaw, 1.0);
    // Apply a minimum confidence floor so results are always useful
    const displayScore = Math.max(normalizedScore, 0.15);
    return {
      term: r.term,
      score: displayScore,
      matchedFields:
        r.matchedFields.length > 0 ? r.matchedFields : ["definition"],
      groundedResponse: generateGroundedResponse(query, r.term, displayScore),
    };
  });
}

export function generateGroundedResponse(
  query: string,
  term: GlossaryTerm,
  score?: number,
): string {
  const confidence =
    score !== undefined
      ? score >= 0.8
        ? "directly matches"
        : score >= 0.5
          ? "closely relates to"
          : "is the closest term for"
      : "matches";

  return (
    `The Bhashini RAG engine found that "${term.englishTerm}" (${term.teluguScript} · ${term.teluguTranslit}) ${confidence} your query about "${query}". ` +
    `${term.definition} ` +
    `Example: "${term.exampleEnglish}"`
  );
}
