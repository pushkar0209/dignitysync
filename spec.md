# DignitySync

## Current State
New project. No existing code.

## Requested Changes (Diff)

### Add
- Landing/marketing page explaining DignitySync's mission and value proposition
- Student Demo interface with three core tool panels:
  1. **Silent Inquiry Mask** — input box where students type informal/vernacular/broken English or Telugu text; output shows the academically re-registered formal English version, with a breakdown of the linguistic operations performed (lexical substitution, passive construction, code-mix normalization, etc.)
  2. **Syntactical Mapping Engine** — input an English sentence (SVO); output shows the Telugu SOV re-ordered equivalent with structural annotations (word order, morphology notes)
  3. **Bilingual Glossary Injector** — student enters a technical term (in English or Telugu); app returns a bilingual definition card with the English term, Telugu equivalent, a plain-language explanation, and example usage in both languages
- A curated glossary database of ~30 technical/academic terms (engineering + medical) stored in the backend with English term, Telugu transliteration, Telugu script, definition, and example sentence
- Register transformation examples gallery — a read-only page showing sample informal→formal conversions with the linguistic operation labeled
- Statistics/impact page showing the socio-economic data (dropout rates, mental health metrics, etc.) presented as visual data cards
- Admin-style Instructor Dashboard showing:
  - Most-queried technical terms (from glossary lookup logs)
  - Register transformation usage count
  - Aggregate stats (total queries, languages used)
- User session tracking (anonymous): track glossary lookups and silent inquiry uses per session

### Modify
N/A

### Remove
N/A

## Implementation Plan

**Backend (Motoko):**
- Data model: `GlossaryTerm` (id, englishTerm, teluguScript, teluguTranslit, definition, exampleEnglish, exampleTelugu, subject: Engineering|Medical|General)
- Data model: `UsageLog` (id, feature: SilentInquiry|GlossaryLookup|SyntaxMap, timestamp, termQueried, sessionId)
- Seed ~30 glossary terms across engineering and medical domains
- Queries: searchGlossary(query: Text) → [GlossaryTerm], getAllTerms() → [GlossaryTerm], getTermsBySubject(subject) → [GlossaryTerm]
- Mutations: logUsage(feature, termQueried, sessionId) → UsageLog
- Dashboard queries: getUsageSummary() → {totalQueries, silentInquiryCount, glossaryCount, syntaxMapCount, topTerms: [(Text, Nat)]}

**Frontend:**
- Multi-page app with nav: Home | Try It | Glossary | Impact | Dashboard
- Home: Hero section with mission statement, three feature cards (Silent Inquiry, Syntax Map, Glossary Injector), CTA to Try It
- Try It: Three tabbed panels for the three core tools; Silent Inquiry and Syntax Map use simulated transformations (rule-based demo) since no LLM is available; Glossary tab queries backend
- Glossary: Searchable/filterable table of all bilingual terms from backend
- Impact: Data visualization cards with the key statistics from the research
- Dashboard: Read-only instructor view with usage analytics from backend
- Register Examples gallery integrated into the Try It / Silent Inquiry panel as collapsible "See Examples" section
