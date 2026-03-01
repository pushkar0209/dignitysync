import { Card, CardContent } from "@/components/ui/card";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { BookOpen, ChevronDown, Search } from "lucide-react";
import { motion } from "motion/react";
import { useMemo, useState } from "react";
import { type GlossaryTerm, useAllTerms } from "../hooks/useQueries";

const SUBJECTS = [
  "All",
  "Engineering",
  "Medical",
  "Mathematics",
  "Physics",
  "Chemistry",
  "General",
];

const subjectColors: Record<
  string,
  { bg: string; text: string; border: string; accent: string }
> = {
  Engineering: {
    bg: "oklch(0.92 0.04 264)",
    text: "oklch(0.28 0.14 264)",
    border: "oklch(0.8 0.08 264)",
    accent: "oklch(0.45 0.14 264)",
  },
  Medical: {
    bg: "oklch(0.92 0.06 160)",
    text: "oklch(0.28 0.14 160)",
    border: "oklch(0.75 0.1 155)",
    accent: "oklch(0.42 0.15 160)",
  },
  Mathematics: {
    bg: "oklch(0.94 0.06 300)",
    text: "oklch(0.32 0.14 300)",
    border: "oklch(0.8 0.1 295)",
    accent: "oklch(0.45 0.15 300)",
  },
  Physics: {
    bg: "oklch(0.93 0.06 210)",
    text: "oklch(0.28 0.14 210)",
    border: "oklch(0.75 0.1 210)",
    accent: "oklch(0.42 0.15 210)",
  },
  Chemistry: {
    bg: "oklch(0.94 0.06 30)",
    text: "oklch(0.38 0.14 30)",
    border: "oklch(0.8 0.1 30)",
    accent: "oklch(0.48 0.16 30)",
  },
  General: {
    bg: "oklch(0.94 0.04 80)",
    text: "oklch(0.38 0.1 70)",
    border: "oklch(0.82 0.08 75)",
    accent: "oklch(0.55 0.12 68)",
  },
};

function TermCard({ term }: { term: GlossaryTerm }) {
  const [open, setOpen] = useState(false);
  const colors = subjectColors[term.subject] || subjectColors.General;

  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <Card
        className="overflow-hidden transition-shadow duration-200 hover:shadow-card-hover"
        style={{ border: `1px solid ${colors.border}` }}
      >
        <CollapsibleTrigger asChild>
          <div className="p-5 cursor-pointer select-none">
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-start gap-3 flex-wrap">
                  <h3
                    className="font-display text-lg font-bold"
                    style={{ color: "oklch(0.22 0.1 264)" }}
                  >
                    {term.englishTerm}
                  </h3>
                  <span
                    className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-body font-semibold flex-shrink-0"
                    style={{
                      background: colors.bg,
                      color: colors.text,
                      border: `1px solid ${colors.border}`,
                    }}
                  >
                    {term.subject}
                  </span>
                </div>
                <p
                  className="telugu-script text-base mt-1.5"
                  style={{ color: colors.accent }}
                >
                  {term.teluguScript}
                  <span
                    className="font-body text-xs italic ml-3 not-[.telugu-script]:font-body"
                    style={{
                      color: "oklch(0.5 0.07 264)",
                      fontFamily: "inherit",
                    }}
                  >
                    ({term.teluguTranslit})
                  </span>
                </p>
              </div>
              <ChevronDown
                className={`h-5 w-5 flex-shrink-0 mt-1 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
                style={{ color: "oklch(0.55 0.08 264)" }}
              />
            </div>
          </div>
        </CollapsibleTrigger>

        <CollapsibleContent>
          <div
            className="px-5 pb-5 space-y-4 border-t"
            style={{ borderColor: colors.border }}
          >
            <div className="pt-4">
              <p
                className="font-body text-xs font-semibold uppercase tracking-widest mb-2"
                style={{ color: "oklch(0.5 0.08 264)" }}
              >
                Definition
              </p>
              <p
                className="font-body text-sm leading-relaxed"
                style={{ color: "oklch(0.35 0.07 264)" }}
              >
                {term.definition}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div
                className="p-4 rounded-xl"
                style={{
                  background: "oklch(0.97 0.015 80)",
                  border: "1px solid oklch(0.9 0.03 264)",
                }}
              >
                <p
                  className="font-body text-[10px] uppercase tracking-widest font-semibold mb-2"
                  style={{ color: "oklch(0.55 0.08 264)" }}
                >
                  English Example
                </p>
                <p
                  className="font-body text-xs leading-relaxed italic"
                  style={{ color: "oklch(0.35 0.07 264)" }}
                >
                  "{term.exampleEnglish}"
                </p>
              </div>
              <div
                className="p-4 rounded-xl"
                style={{
                  background: colors.bg,
                  border: `1px solid ${colors.border}`,
                }}
              >
                <p
                  className="font-body text-[10px] uppercase tracking-widest font-semibold mb-2"
                  style={{ color: colors.accent }}
                >
                  Telugu Example
                </p>
                <p
                  className="telugu-script text-sm leading-relaxed"
                  style={{ color: colors.text }}
                >
                  {term.exampleTelugu}
                </p>
              </div>
            </div>
          </div>
        </CollapsibleContent>
      </Card>
    </Collapsible>
  );
}

export default function GlossaryPage() {
  const [activeSubject, setActiveSubject] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const { data: allTerms, isLoading } = useAllTerms();

  const filteredTerms = useMemo(() => {
    if (!allTerms) return [];
    let terms = allTerms;
    if (activeSubject !== "All") {
      terms = terms.filter((t) => t.subject === activeSubject);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      terms = terms.filter(
        (t) =>
          t.englishTerm.toLowerCase().includes(q) ||
          t.teluguTranslit.toLowerCase().includes(q) ||
          t.teluguScript.includes(q) ||
          t.definition.toLowerCase().includes(q) ||
          t.subject.toLowerCase().includes(q),
      );
    }
    return terms;
  }, [allTerms, activeSubject, searchQuery]);

  const termCounts = useMemo(() => {
    if (!allTerms) return {};
    return SUBJECTS.reduce(
      (acc, subj) => {
        acc[subj] =
          subj === "All"
            ? allTerms.length
            : allTerms.filter((t) => t.subject === subj).length;
        return acc;
      },
      {} as Record<string, number>,
    );
  }, [allTerms]);

  return (
    <div className="py-12" style={{ background: "oklch(0.985 0.005 80)" }}>
      <div className="container mx-auto px-4 lg:px-6 max-w-5xl">
        {/* Header */}
        <motion.div
          className="mb-10"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="flex items-center gap-3 mb-4">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: "oklch(0.92 0.05 60)" }}
            >
              <BookOpen
                className="h-5 w-5"
                style={{ color: "oklch(0.55 0.18 60)" }}
              />
            </div>
            <div>
              <p
                className="font-body text-xs tracking-widest uppercase font-semibold"
                style={{ color: "oklch(0.55 0.12 264)" }}
              >
                Bilingual Glossary
              </p>
              <h1
                className="font-display text-3xl md:text-4xl font-bold"
                style={{ color: "oklch(0.22 0.1 264)" }}
              >
                Technical Vocabulary
              </h1>
            </div>
          </div>
          <p
            className="font-body text-base leading-relaxed max-w-2xl"
            style={{ color: "oklch(0.45 0.07 264)" }}
          >
            Browse and search all technical terms with bilingual definitions.
            Each term includes Telugu script, transliteration, and contextual
            example sentences.
          </p>
        </motion.div>

        {/* Search + Filter */}
        <motion.div
          className="mb-6 space-y-4"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
        >
          <div className="relative">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4"
              style={{ color: "oklch(0.55 0.08 264)" }}
            />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search terms in English or Telugu..."
              className="pl-10 font-body text-sm"
              style={{ borderColor: "oklch(0.85 0.04 264)" }}
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {SUBJECTS.map((subj) => (
              <button
                key={subj}
                type="button"
                onClick={() => setActiveSubject(subj)}
                className="px-3.5 py-1.5 rounded-full text-xs font-body font-semibold transition-all flex items-center gap-1.5"
                style={
                  activeSubject === subj
                    ? {
                        background: "oklch(0.28 0.14 264)",
                        color: "oklch(0.95 0.02 264)",
                      }
                    : {
                        background: "oklch(0.94 0.03 264)",
                        color: "oklch(0.4 0.08 264)",
                        border: "1px solid oklch(0.87 0.04 264)",
                      }
                }
              >
                {subj}
                {termCounts[subj] !== undefined && (
                  <span
                    className="text-[10px] px-1.5 py-0.5 rounded-full font-semibold"
                    style={{
                      background:
                        activeSubject === subj
                          ? "oklch(0.45 0.12 264)"
                          : "oklch(0.85 0.04 264)",
                      color:
                        activeSubject === subj
                          ? "oklch(0.95 0.02 264)"
                          : "oklch(0.45 0.07 264)",
                    }}
                  >
                    {termCounts[subj]}
                  </span>
                )}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Results count */}
        {!isLoading && (
          <p
            className="font-body text-xs mb-5"
            style={{ color: "oklch(0.55 0.06 264)" }}
          >
            {filteredTerms.length} term{filteredTerms.length !== 1 ? "s" : ""}
            {searchQuery && ` for "${searchQuery}"`}
            {activeSubject !== "All" && ` in ${activeSubject}`}
          </p>
        )}

        {/* Terms list */}
        {isLoading ? (
          <div className="space-y-4">
            {["a", "b", "c", "d", "e", "f"].map((k) => (
              <Skeleton key={k} className="h-20 w-full rounded-xl" />
            ))}
          </div>
        ) : filteredTerms.length > 0 ? (
          <div className="space-y-3">
            {filteredTerms.map((term) => (
              <TermCard key={Number(term.id)} term={term} />
            ))}
          </div>
        ) : (
          <div
            className="p-12 rounded-2xl text-center"
            style={{
              background: "oklch(0.97 0.015 80)",
              border: "1px dashed oklch(0.85 0.04 264)",
            }}
          >
            <p
              className="font-body text-base font-medium mb-2"
              style={{ color: "oklch(0.35 0.08 264)" }}
            >
              No terms found
            </p>
            <p
              className="font-body text-sm"
              style={{ color: "oklch(0.55 0.06 264)" }}
            >
              {searchQuery
                ? "Try a different search term"
                : `No terms available for ${activeSubject}`}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
