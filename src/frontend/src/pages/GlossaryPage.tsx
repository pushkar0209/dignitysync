import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import {
  BookOpen,
  ChevronDown,
  Cpu,
  Mic,
  MicOff,
  Radio,
  Search,
  Sparkles,
  StopCircle,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { useSession } from "../context/SessionContext";
import {
  type GlossaryTerm,
  useAllTerms,
  useLogUsage,
} from "../hooks/useQueries";
import type { BhashiniSession } from "../utils/bhashiniMock";
import { createBhashiniSession } from "../utils/bhashiniMock";
import { type RAGResult, ragQuery } from "../utils/ragEngine";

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
  { bg: string; text: string; border: string; accent: string; dot: string }
> = {
  Engineering: {
    bg: "oklch(0.92 0.04 264)",
    text: "oklch(0.28 0.14 264)",
    border: "oklch(0.8 0.08 264)",
    accent: "oklch(0.45 0.14 264)",
    dot: "oklch(0.45 0.18 264)",
  },
  Medical: {
    bg: "oklch(0.92 0.06 160)",
    text: "oklch(0.28 0.14 160)",
    border: "oklch(0.75 0.1 155)",
    accent: "oklch(0.42 0.15 160)",
    dot: "oklch(0.5 0.18 160)",
  },
  Mathematics: {
    bg: "oklch(0.94 0.06 300)",
    text: "oklch(0.32 0.14 300)",
    border: "oklch(0.8 0.1 295)",
    accent: "oklch(0.45 0.15 300)",
    dot: "oklch(0.5 0.2 300)",
  },
  Physics: {
    bg: "oklch(0.93 0.06 210)",
    text: "oklch(0.28 0.14 210)",
    border: "oklch(0.75 0.1 210)",
    accent: "oklch(0.42 0.15 210)",
    dot: "oklch(0.48 0.18 210)",
  },
  Chemistry: {
    bg: "oklch(0.94 0.06 30)",
    text: "oklch(0.38 0.14 30)",
    border: "oklch(0.8 0.1 30)",
    accent: "oklch(0.48 0.16 30)",
    dot: "oklch(0.55 0.2 30)",
  },
  General: {
    bg: "oklch(0.94 0.04 80)",
    text: "oklch(0.38 0.1 70)",
    border: "oklch(0.82 0.08 75)",
    accent: "oklch(0.55 0.12 68)",
    dot: "oklch(0.62 0.16 68)",
  },
};

function getScoreColor(score: number): {
  bg: string;
  text: string;
  label: string;
} {
  if (score >= 0.75)
    return {
      bg: "oklch(0.92 0.08 155)",
      text: "oklch(0.3 0.15 155)",
      label: "Exact Match",
    };
  if (score >= 0.5)
    return {
      bg: "oklch(0.92 0.08 155)",
      text: "oklch(0.3 0.15 155)",
      label: "High Relevance",
    };
  if (score >= 0.3)
    return {
      bg: "oklch(0.94 0.1 75)",
      text: "oklch(0.4 0.18 55)",
      label: "Related",
    };
  return {
    bg: "oklch(0.93 0.06 264)",
    text: "oklch(0.42 0.1 264)",
    label: "Closest Term",
  };
}

// ─── Term Card ─────────────────────────────────────────────────────────────────
function TermCard({
  term,
  ragHighlighted = false,
}: {
  term: GlossaryTerm;
  ragHighlighted?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const colors = subjectColors[term.subject] || subjectColors.General;

  return (
    <motion.div
      layout
      whileHover={{ y: -2 }}
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
    >
      <Collapsible open={open} onOpenChange={setOpen}>
        <Card
          className="overflow-hidden transition-shadow duration-200"
          style={{
            border: ragHighlighted
              ? "2px solid oklch(0.72 0.2 52)"
              : `1px solid ${colors.border}`,
            boxShadow: ragHighlighted
              ? "0 0 0 4px oklch(0.82 0.16 68 / 0.18), 0 4px 24px oklch(0.72 0.2 52 / 0.15)"
              : undefined,
          }}
        >
          {ragHighlighted && (
            <div
              className="px-5 py-1.5 flex items-center gap-2"
              style={{ background: "oklch(0.94 0.08 68)" }}
            >
              <Sparkles
                className="h-3.5 w-3.5"
                style={{ color: "oklch(0.55 0.2 52)" }}
              />
              <span
                className="font-body text-[10px] font-bold uppercase tracking-widest"
                style={{ color: "oklch(0.4 0.18 52)" }}
              >
                RAG Match — Top Result
              </span>
            </div>
          )}
          <CollapsibleTrigger asChild>
            <div className="p-5 cursor-pointer select-none group">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-start gap-3 flex-wrap">
                    <h3
                      className="font-display text-lg font-bold transition-colors"
                      style={{ color: "oklch(0.22 0.1 264)" }}
                    >
                      {term.englishTerm}
                    </h3>
                    <span
                      className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-body font-semibold flex-shrink-0"
                      style={{
                        background: colors.bg,
                        color: colors.text,
                        border: `1px solid ${colors.border}`,
                      }}
                    >
                      <span
                        className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                        style={{ background: colors.dot }}
                      />
                      {term.subject}
                    </span>
                  </div>
                  <p
                    className="telugu-script text-base mt-1.5"
                    style={{ color: colors.accent }}
                  >
                    {term.teluguScript}
                    <span
                      className="font-body text-xs italic ml-3"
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
    </motion.div>
  );
}

// ─── RAG Ask Panel ─────────────────────────────────────────────────────────────
function RAGAskPanel({
  terms,
  onHighlightTermId,
}: {
  terms: GlossaryTerm[];
  onHighlightTermId: (id: bigint | null) => void;
}) {
  const [query, setQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [results, setResults] = useState<RAGResult[]>([]);
  const [searched, setSearched] = useState(false);
  const { mutate: logUsage } = useLogUsage();
  const { sessionId } = useSession();
  const inputRef = useRef<HTMLInputElement>(null);

  const handleAsk = useCallback(() => {
    if (!query.trim() || terms.length === 0) return;
    setIsSearching(true);
    setResults([]);
    onHighlightTermId(null);

    setTimeout(() => {
      const ragResults = ragQuery(query.trim(), terms);
      setResults(ragResults);
      setSearched(true);
      setIsSearching(false);

      if (ragResults.length > 0) {
        onHighlightTermId(ragResults[0].term.id);
      }

      logUsage({
        feature: "RAGLookup",
        termQueried: query.slice(0, 100),
        sessionId,
      });
    }, 900);
  }, [query, terms, onHighlightTermId, logUsage, sessionId]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleAsk();
  };

  const clearResults = () => {
    setResults([]);
    setSearched(false);
    setQuery("");
    onHighlightTermId(null);
  };

  return (
    <div
      className="rounded-2xl overflow-hidden mb-6"
      style={{
        background: "oklch(0.995 0.002 80)",
        border: "1px solid oklch(0.88 0.04 264)",
        boxShadow: "0 4px 32px oklch(0.28 0.14 264 / 0.08)",
      }}
    >
      {/* Header */}
      <div
        className="px-6 py-4 flex items-center gap-3"
        style={{
          background:
            "linear-gradient(135deg, oklch(0.28 0.14 264) 0%, oklch(0.32 0.14 280) 100%)",
        }}
      >
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center"
          style={{ background: "oklch(0.82 0.16 68 / 0.25)" }}
        >
          <Sparkles
            className="h-4 w-4"
            style={{ color: "oklch(0.92 0.12 75)" }}
          />
        </div>
        <div>
          <h2
            className="font-display text-base font-bold"
            style={{ color: "oklch(0.97 0.01 264)" }}
          >
            RAG Glossary Engine
          </h2>
          <p
            className="font-body text-xs"
            style={{ color: "oklch(0.75 0.06 264)" }}
          >
            Retrieval-Augmented Generation · In-memory knowledge base
          </p>
        </div>
        <div className="ml-auto flex items-center gap-1.5">
          <span
            className="w-1.5 h-1.5 rounded-full animate-pulse"
            style={{ background: "oklch(0.75 0.18 155)" }}
          />
          <span
            className="font-body text-[10px] font-semibold uppercase tracking-widest"
            style={{ color: "oklch(0.75 0.08 264)" }}
          >
            Live
          </span>
        </div>
      </div>

      {/* Search bar */}
      <div className="p-5">
        <div className="flex gap-3">
          <div className="relative flex-1">
            <Search
              className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4"
              style={{ color: "oklch(0.55 0.08 264)" }}
            />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask anything about a technical concept... (e.g. 'capacitor', 'osmosis', 'entropy')"
              className="w-full pl-10 pr-4 py-3 font-body text-sm rounded-xl outline-none transition-shadow focus:shadow-md"
              style={{
                background: "oklch(0.97 0.015 264)",
                border: "1.5px solid oklch(0.85 0.04 264)",
                color: "oklch(0.22 0.1 264)",
              }}
            />
          </div>
          <Button
            onClick={handleAsk}
            disabled={isSearching || !query.trim()}
            className="font-body font-semibold px-5 rounded-xl shrink-0"
            style={{
              background: isSearching
                ? "oklch(0.55 0.1 264)"
                : "oklch(0.28 0.14 264)",
              color: "oklch(0.98 0.005 264)",
              border: "none",
              minWidth: "80px",
            }}
          >
            {isSearching ? (
              <span className="flex items-center gap-2">
                <span className="flex gap-1">
                  {[0, 1, 2].map((i) => (
                    <span
                      key={i}
                      className="w-1.5 h-1.5 rounded-full animate-bounce"
                      style={{
                        background: "oklch(0.85 0.05 264)",
                        animationDelay: `${i * 0.15}s`,
                      }}
                    />
                  ))}
                </span>
              </span>
            ) : (
              <>
                <Sparkles className="h-4 w-4 mr-1.5" />
                Ask
              </>
            )}
          </Button>
        </div>

        {isSearching && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="font-body text-xs mt-2.5 flex items-center gap-2"
            style={{ color: "oklch(0.5 0.08 264)" }}
          >
            <Zap
              className="h-3.5 w-3.5 animate-pulse"
              style={{ color: "oklch(0.65 0.18 68)" }}
            />
            Retrieving from knowledge base · Scoring semantic relevance...
          </motion.p>
        )}
      </div>

      {/* Results */}
      <AnimatePresence>
        {searched && !isSearching && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="px-5 pb-5 space-y-4"
          >
            {results.length === 0 ? (
              <div
                className="p-4 rounded-xl text-center"
                style={{
                  background: "oklch(0.97 0.01 264)",
                  border: "1px dashed oklch(0.85 0.04 264)",
                }}
              >
                <p
                  className="font-body text-sm"
                  style={{ color: "oklch(0.45 0.07 264)" }}
                >
                  Bhashini engine is loading the knowledge base — please try
                  again.
                </p>
              </div>
            ) : (
              <>
                {/* Top result */}
                {(() => {
                  const top = results[0];
                  const sc = getScoreColor(top.score);
                  return (
                    <div
                      className="p-5 rounded-xl"
                      style={{
                        background: "oklch(0.97 0.015 80)",
                        border: "2px solid oklch(0.82 0.16 68 / 0.4)",
                      }}
                    >
                      <div className="flex items-start gap-3 mb-3">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap mb-1">
                            <span
                              className="font-display font-bold text-base"
                              style={{ color: "oklch(0.22 0.1 264)" }}
                            >
                              {top.term.englishTerm}
                            </span>
                            <span
                              className="font-body text-xs font-bold px-2.5 py-0.5 rounded-full"
                              style={{ background: sc.bg, color: sc.text }}
                            >
                              {sc.label} · {Math.round(top.score * 100)}%
                            </span>
                          </div>
                          <p
                            className="telugu-script text-sm"
                            style={{
                              color:
                                subjectColors[top.term.subject]?.accent ||
                                "oklch(0.45 0.12 264)",
                            }}
                          >
                            {top.term.teluguScript}
                            <span
                              className="font-body text-xs italic ml-2 not-italic"
                              style={{ fontFamily: "inherit" }}
                            >
                              ({top.term.teluguTranslit})
                            </span>
                          </p>
                        </div>
                        <span
                          className="font-body text-[10px] font-semibold px-2 py-1 rounded-full flex-shrink-0"
                          style={{
                            background:
                              subjectColors[top.term.subject]?.bg ||
                              "oklch(0.93 0.03 264)",
                            color:
                              subjectColors[top.term.subject]?.text ||
                              "oklch(0.35 0.08 264)",
                          }}
                        >
                          {top.term.subject}
                        </span>
                      </div>

                      {/* Grounded response */}
                      <div
                        className="p-4 rounded-lg mt-3"
                        style={{
                          background: "oklch(0.28 0.14 264 / 0.05)",
                          border: "1px solid oklch(0.85 0.06 264 / 0.4)",
                        }}
                      >
                        <p
                          className="font-body text-xs font-semibold uppercase tracking-widest mb-2"
                          style={{ color: "oklch(0.45 0.12 264)" }}
                        >
                          Grounded Response
                        </p>
                        <p
                          className="font-body text-sm leading-relaxed"
                          style={{ color: "oklch(0.32 0.08 264)" }}
                        >
                          {top.groundedResponse}
                        </p>
                      </div>

                      {/* Matched fields */}
                      <div className="flex flex-wrap gap-1.5 mt-3">
                        <span
                          className="font-body text-[10px] font-semibold uppercase tracking-wider"
                          style={{ color: "oklch(0.55 0.06 264)" }}
                        >
                          Matched:
                        </span>
                        {top.matchedFields.map((f) => (
                          <span
                            key={f}
                            className="font-body text-[10px] px-1.5 py-0.5 rounded"
                            style={{
                              background: "oklch(0.9 0.04 264)",
                              color: "oklch(0.42 0.1 264)",
                            }}
                          >
                            {f}
                          </span>
                        ))}
                      </div>
                    </div>
                  );
                })()}

                {/* Also relevant */}
                {results.length > 1 && (
                  <div>
                    <p
                      className="font-body text-xs font-semibold uppercase tracking-widest mb-3"
                      style={{ color: "oklch(0.5 0.08 264)" }}
                    >
                      Also Relevant
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {results.slice(1).map((r) => {
                        const sc = getScoreColor(r.score);
                        return (
                          <div
                            key={Number(r.term.id)}
                            className="p-4 rounded-xl"
                            style={{
                              background: "oklch(0.97 0.01 264)",
                              border: "1px solid oklch(0.88 0.03 264)",
                            }}
                          >
                            <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                              <span
                                className="font-display font-bold text-sm"
                                style={{ color: "oklch(0.28 0.1 264)" }}
                              >
                                {r.term.englishTerm}
                              </span>
                              <span
                                className="font-body text-[10px] font-bold px-1.5 py-0.5 rounded-full"
                                style={{ background: sc.bg, color: sc.text }}
                              >
                                {Math.round(r.score * 100)}%
                              </span>
                            </div>
                            <p
                              className="font-body text-xs leading-relaxed"
                              style={{ color: "oklch(0.45 0.07 264)" }}
                            >
                              {r.term.definition.slice(0, 100)}
                              {r.term.definition.length > 100 ? "..." : ""}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  onClick={clearResults}
                  className="font-body text-xs font-semibold hover:underline"
                  style={{ color: "oklch(0.55 0.1 264)" }}
                >
                  Clear results
                </button>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Bhashini Live Panel ────────────────────────────────────────────────────────
function BhashiniLivePanel({
  terms,
  onClose,
}: {
  terms: GlossaryTerm[];
  onClose: () => void;
}) {
  const [bhashiniSession, setBhashiniSession] = useState<BhashiniSession>({
    state: "idle",
    transcript: "",
    chunks: [],
    detectedTerms: [],
  });
  const sessionRef = useRef<{ start: () => void; stop: () => void } | null>(
    null,
  );
  const [detectedTermInfo, setDetectedTermInfo] = useState<GlossaryTerm[]>([]);
  const transcriptRef = useRef<HTMLDivElement>(null);

  const glossaryTermNames = useMemo(
    () => terms.map((t) => t.englishTerm),
    [terms],
  );

  useEffect(() => {
    const s = createBhashiniSession(glossaryTermNames, (update) => {
      setBhashiniSession(update);
    });
    sessionRef.current = s;
    return () => {
      s.stop();
    };
  }, [glossaryTermNames]);

  // When new terms detected, look them up
  useEffect(() => {
    if (bhashiniSession.detectedTerms.length > 0) {
      const found = bhashiniSession.detectedTerms
        .map((name) =>
          terms.find((t) => t.englishTerm.toLowerCase() === name.toLowerCase()),
        )
        .filter(Boolean) as GlossaryTerm[];
      setDetectedTermInfo(found);
    }
  }, [bhashiniSession.detectedTerms, terms]);

  // Autoscroll transcript
  // biome-ignore lint/correctness/useExhaustiveDependencies: transcript content drives scroll
  useEffect(() => {
    if (transcriptRef.current) {
      transcriptRef.current.scrollTop = transcriptRef.current.scrollHeight;
    }
  }, [bhashiniSession.transcript]);

  const handleStart = () => sessionRef.current?.start();
  const handleStop = () => sessionRef.current?.stop();

  const state = bhashiniSession.state;
  const isLive = state === "connecting" || state === "streaming";
  const isDone = state === "done";
  const isProcessing = state === "processing";

  const statusConfig: Record<
    string,
    { label: string; color: string; pulse: boolean }
  > = {
    idle: { label: "Ready", color: "oklch(0.55 0.06 264)", pulse: false },
    connecting: {
      label: "Connecting to Bhashini ULCA...",
      color: "oklch(0.65 0.18 68)",
      pulse: true,
    },
    streaming: {
      label: "Streaming ASR (Abhilekh)...",
      color: "oklch(0.5 0.18 155)",
      pulse: true,
    },
    processing: {
      label: "Processing...",
      color: "oklch(0.55 0.15 264)",
      pulse: true,
    },
    done: { label: "Complete", color: "oklch(0.5 0.18 155)", pulse: false },
    error: { label: "Error", color: "oklch(0.55 0.2 27)", pulse: false },
  };

  const status = statusConfig[state] || statusConfig.idle;

  return (
    <motion.div
      initial={{ opacity: 0, y: -12, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -12, scale: 0.97 }}
      transition={{ duration: 0.3 }}
      className="rounded-2xl overflow-hidden mb-6"
      style={{
        background: "oklch(0.12 0.08 264)",
        border: "1px solid oklch(0.3 0.12 264)",
        boxShadow: "0 8px 40px oklch(0.18 0.12 264 / 0.4)",
      }}
    >
      {/* Header */}
      <div
        className="px-6 py-4 flex items-center gap-3"
        style={{ borderBottom: "1px solid oklch(0.22 0.1 264)" }}
      >
        <div className="flex items-center gap-2">
          <Radio className="h-4 w-4" style={{ color: "oklch(0.82 0.16 68)" }} />
          <span
            className="font-body text-sm font-bold"
            style={{ color: "oklch(0.92 0.04 264)" }}
          >
            Bhashini Live ASR
          </span>
        </div>

        {/* Status */}
        <div className="flex items-center gap-2 ml-auto">
          <span
            className={`w-2 h-2 rounded-full ${status.pulse ? "animate-pulse" : ""}`}
            style={{ background: status.color }}
          />
          <span
            className="font-body text-xs"
            style={{ color: "oklch(0.7 0.06 264)" }}
          >
            {status.label}
          </span>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="font-body text-xs hover:underline ml-2"
          style={{ color: "oklch(0.6 0.06 264)" }}
        >
          ✕ Close
        </button>
      </div>

      <div className="p-5 space-y-5">
        {/* Mic controls */}
        <div className="flex items-center gap-3">
          <motion.button
            type="button"
            onClick={handleStart}
            disabled={isLive || isProcessing}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.96 }}
            className="relative flex items-center gap-2.5 px-5 py-3 rounded-xl font-body font-semibold text-sm disabled:opacity-50 disabled:cursor-not-allowed"
            style={{
              background: isLive
                ? "oklch(0.5 0.18 155 / 0.2)"
                : "oklch(0.82 0.16 68)",
              color: isLive ? "oklch(0.5 0.18 155)" : "oklch(0.18 0.06 40)",
              border: isLive
                ? "1px solid oklch(0.5 0.18 155)"
                : "1px solid transparent",
            }}
          >
            {isLive ? (
              <>
                <span
                  className="w-2 h-2 rounded-full animate-pulse"
                  style={{ background: "oklch(0.5 0.18 155)" }}
                />
                <Mic className="h-4 w-4" />
                Streaming
              </>
            ) : (
              <>
                <Mic className="h-4 w-4" />
                Start Live ASR
              </>
            )}
          </motion.button>

          {(isLive || isProcessing) && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleStop}
              className="font-body text-xs"
              style={{
                borderColor: "oklch(0.35 0.1 27)",
                color: "oklch(0.75 0.15 27)",
                background: "transparent",
              }}
            >
              <StopCircle className="h-3.5 w-3.5 mr-1.5" />
              Stop
            </Button>
          )}

          {isDone && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleStart}
              className="font-body text-xs"
              style={{
                borderColor: "oklch(0.35 0.1 264)",
                color: "oklch(0.7 0.06 264)",
                background: "transparent",
              }}
            >
              <MicOff className="h-3.5 w-3.5 mr-1.5" />
              Run Again
            </Button>
          )}
        </div>

        {/* Transcript area */}
        {(bhashiniSession.chunks.length > 0 || isProcessing || isDone) && (
          <div
            ref={transcriptRef}
            className="rounded-xl p-4 max-h-40 overflow-y-auto"
            style={{
              background: "oklch(0.08 0.06 264)",
              border: "1px solid oklch(0.22 0.1 264)",
            }}
          >
            <p
              className="font-body text-xs font-semibold uppercase tracking-widest mb-2"
              style={{ color: "oklch(0.5 0.08 264)" }}
            >
              Live Transcript
            </p>
            <p
              className="font-body text-sm leading-relaxed"
              style={{ color: "oklch(0.88 0.04 264)" }}
            >
              {bhashiniSession.chunks.map((chunk) => {
                const isDetected = !!chunk.detectedTerm;
                return (
                  <span
                    key={chunk.timestamp}
                    className={isDetected ? "font-semibold" : ""}
                    style={
                      isDetected
                        ? {
                            color: "oklch(0.82 0.16 68)",
                            textDecoration: "underline",
                            textUnderlineOffset: "3px",
                            textDecorationColor: "oklch(0.65 0.18 68 / 0.7)",
                          }
                        : undefined
                    }
                  >
                    {chunk.word}{" "}
                  </span>
                );
              })}
              {isLive && (
                <span
                  className="inline-block w-0.5 h-4 ml-0.5 animate-pulse align-middle"
                  style={{ background: "oklch(0.82 0.16 68)" }}
                />
              )}
            </p>
          </div>
        )}

        {/* Detected terms */}
        <AnimatePresence>
          {detectedTermInfo.length > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
            >
              <p
                className="font-body text-xs font-semibold uppercase tracking-widest mb-3"
                style={{ color: "oklch(0.55 0.12 68)" }}
              >
                Detected Technical Terms
              </p>
              <div className="space-y-3">
                {detectedTermInfo.map((term) => {
                  const colors =
                    subjectColors[term.subject] || subjectColors.General;
                  return (
                    <motion.div
                      key={Number(term.id)}
                      initial={{ opacity: 0, x: -12 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="p-3 rounded-xl flex items-start gap-3"
                      style={{
                        background: "oklch(0.16 0.1 264)",
                        border: "1px solid oklch(0.82 0.16 68 / 0.3)",
                      }}
                    >
                      <Sparkles
                        className="h-4 w-4 flex-shrink-0 mt-0.5"
                        style={{ color: "oklch(0.82 0.16 68)" }}
                      />
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span
                            className="font-body text-sm font-bold"
                            style={{ color: "oklch(0.92 0.04 264)" }}
                          >
                            {term.englishTerm}
                          </span>
                          <span
                            className="font-body text-[10px] px-1.5 py-0.5 rounded-full font-semibold"
                            style={{
                              background: `${colors.bg}20`,
                              color: colors.dot,
                            }}
                          >
                            {term.subject}
                          </span>
                        </div>
                        <p
                          className="telugu-script text-xs"
                          style={{ color: "oklch(0.72 0.12 68)" }}
                        >
                          {term.teluguScript}
                          <span
                            className="font-body ml-2 text-[10px] not-italic"
                            style={{
                              fontFamily: "inherit",
                              color: "oklch(0.55 0.08 264)",
                            }}
                          >
                            ({term.teluguTranslit})
                          </span>
                        </p>
                        <p
                          className="font-body text-xs mt-1 leading-relaxed"
                          style={{ color: "oklch(0.65 0.06 264)" }}
                        >
                          {term.definition.slice(0, 80)}
                          {term.definition.length > 80 ? "..." : ""}
                        </p>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer */}
      <div
        className="px-5 py-3 flex items-center gap-2"
        style={{
          background: "oklch(0.08 0.06 264)",
          borderTop: "1px solid oklch(0.2 0.08 264)",
        }}
      >
        <Cpu className="h-3.5 w-3.5" style={{ color: "oklch(0.5 0.08 264)" }} />
        <span
          className="font-body text-[10px]"
          style={{ color: "oklch(0.45 0.06 264)" }}
        >
          Powered by Bhashini ULCA Pipeline · Abhilekh ASR · Yotta Shakti Cloud
        </span>
      </div>
    </motion.div>
  );
}

// ─── Main Glossary Page ─────────────────────────────────────────────────────────
export default function GlossaryPage() {
  const [activeSubject, setActiveSubject] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [showBhashini, setShowBhashini] = useState(false);
  const [highlightedTermId, setHighlightedTermId] = useState<bigint | null>(
    null,
  );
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

  // When RAG highlights a term, sort it to top of list
  const sortedTerms = useMemo(() => {
    if (!highlightedTermId) return filteredTerms;
    const highlighted = filteredTerms.find((t) => t.id === highlightedTermId);
    if (!highlighted) return filteredTerms;
    return [
      highlighted,
      ...filteredTerms.filter((t) => t.id !== highlightedTermId),
    ];
  }, [filteredTerms, highlightedTermId]);

  return (
    <div className="py-10" style={{ background: "oklch(0.985 0.005 80)" }}>
      <div className="container mx-auto px-4 lg:px-6 max-w-6xl">
        {/* Header */}
        <motion.div
          className="mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-3">
              <div
                className="w-11 h-11 rounded-xl flex items-center justify-center"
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

            {/* Live Mode button */}
            <motion.button
              type="button"
              onClick={() => setShowBhashini((v) => !v)}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl font-body text-sm font-semibold transition-all"
              style={
                showBhashini
                  ? {
                      background: "oklch(0.12 0.08 264)",
                      color: "oklch(0.82 0.16 68)",
                      border: "1.5px solid oklch(0.3 0.12 264)",
                    }
                  : {
                      background: "oklch(0.22 0.1 264)",
                      color: "oklch(0.95 0.02 264)",
                      border: "1.5px solid oklch(0.32 0.12 264)",
                    }
              }
            >
              {showBhashini ? (
                <>
                  <MicOff className="h-4 w-4" />
                  Close Live Mode
                </>
              ) : (
                <>
                  <Radio className="h-4 w-4 animate-pulse" />
                  Live Mode
                  <Badge
                    className="font-body text-[10px] px-1.5 py-0 ml-1"
                    style={{
                      background: "oklch(0.82 0.16 68)",
                      color: "oklch(0.18 0.06 40)",
                      border: "none",
                    }}
                  >
                    Bhashini
                  </Badge>
                </>
              )}
            </motion.button>
          </div>

          <p
            className="font-body text-base leading-relaxed max-w-2xl mt-3"
            style={{ color: "oklch(0.45 0.07 264)" }}
          >
            Browse and search all technical terms with bilingual definitions.
            Use the{" "}
            <strong
              className="font-semibold"
              style={{ color: "oklch(0.35 0.1 264)" }}
            >
              RAG Glossary Engine
            </strong>{" "}
            for intelligent retrieval, or activate Live Mode for real-time ASR
            term detection.
          </p>
        </motion.div>

        {/* Main layout: sidebar + content */}
        <div className="flex gap-6 items-start">
          {/* Sidebar */}
          <motion.aside
            className="hidden lg:block flex-shrink-0"
            style={{ width: "260px" }}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
          >
            <div
              className="rounded-2xl p-5 sticky top-6"
              style={{
                background: "oklch(0.995 0.002 80)",
                border: "1px solid oklch(0.88 0.04 264)",
              }}
            >
              <p
                className="font-body text-[10px] uppercase tracking-widest font-bold mb-4"
                style={{ color: "oklch(0.5 0.08 264)" }}
              >
                Subject Filter
              </p>

              <div className="space-y-1.5">
                {SUBJECTS.map((subj) => {
                  const colors = subjectColors[subj] || subjectColors.General;
                  const isActive = activeSubject === subj;
                  const count = termCounts[subj] ?? 0;
                  return (
                    <button
                      key={subj}
                      type="button"
                      onClick={() => setActiveSubject(subj)}
                      className="w-full flex items-center justify-between px-3 py-2 rounded-lg font-body text-sm font-semibold transition-all"
                      style={
                        isActive
                          ? {
                              background: "oklch(0.28 0.14 264)",
                              color: "oklch(0.95 0.02 264)",
                            }
                          : {
                              background: "transparent",
                              color: "oklch(0.42 0.08 264)",
                            }
                      }
                    >
                      <span className="flex items-center gap-2">
                        {subj !== "All" && (
                          <span
                            className="w-2 h-2 rounded-full flex-shrink-0"
                            style={{ background: colors.dot }}
                          />
                        )}
                        {subj}
                      </span>
                      <span
                        className="font-body text-xs px-2 py-0.5 rounded-full font-semibold"
                        style={{
                          background: isActive
                            ? "oklch(0.45 0.12 264)"
                            : "oklch(0.92 0.03 264)",
                          color: isActive
                            ? "oklch(0.95 0.02 264)"
                            : "oklch(0.52 0.07 264)",
                        }}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Divider */}
              <div
                className="my-4"
                style={{ borderTop: "1px solid oklch(0.9 0.03 264)" }}
              />

              {/* Stats */}
              <div className="space-y-3">
                <p
                  className="font-body text-[10px] uppercase tracking-widest font-bold"
                  style={{ color: "oklch(0.5 0.08 264)" }}
                >
                  Corpus Stats
                </p>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span
                      className="font-body text-xs"
                      style={{ color: "oklch(0.52 0.07 264)" }}
                    >
                      Total Terms
                    </span>
                    <span
                      className="font-body text-xs font-bold"
                      style={{ color: "oklch(0.28 0.14 264)" }}
                    >
                      {termCounts.All ?? 0}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span
                      className="font-body text-xs"
                      style={{ color: "oklch(0.52 0.07 264)" }}
                    >
                      Subjects
                    </span>
                    <span
                      className="font-body text-xs font-bold"
                      style={{ color: "oklch(0.28 0.14 264)" }}
                    >
                      6
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </motion.aside>

          {/* Main content */}
          <div className="flex-1 min-w-0">
            {/* Mobile subject pills */}
            <div className="flex flex-wrap gap-2 mb-5 lg:hidden">
              {SUBJECTS.map((subj) => (
                <button
                  key={subj}
                  type="button"
                  onClick={() => setActiveSubject(subj)}
                  className="px-3.5 py-1.5 rounded-full text-xs font-body font-semibold transition-all"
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
                    <span className="ml-1.5 text-[10px]">
                      ({termCounts[subj]})
                    </span>
                  )}
                </button>
              ))}
            </div>

            {/* Search */}
            <motion.div
              className="mb-5"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.05 }}
            >
              <div className="relative">
                <Search
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4"
                  style={{ color: "oklch(0.55 0.08 264)" }}
                />
                <Input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Quick search terms in English or Telugu..."
                  className="pl-10 font-body text-sm"
                  style={{ borderColor: "oklch(0.85 0.04 264)" }}
                />
              </div>
            </motion.div>

            {/* RAG Ask Panel */}
            {!isLoading && allTerms && allTerms.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.1 }}
              >
                <RAGAskPanel
                  terms={allTerms}
                  onHighlightTermId={setHighlightedTermId}
                />
              </motion.div>
            )}

            {/* Bhashini Live Panel */}
            <AnimatePresence>
              {showBhashini && allTerms && (
                <BhashiniLivePanel
                  terms={allTerms}
                  onClose={() => setShowBhashini(false)}
                />
              )}
            </AnimatePresence>

            {/* Results count */}
            {!isLoading && (
              <p
                className="font-body text-xs mb-4"
                style={{ color: "oklch(0.55 0.06 264)" }}
              >
                {sortedTerms.length} term{sortedTerms.length !== 1 ? "s" : ""}
                {searchQuery && ` for "${searchQuery}"`}
                {activeSubject !== "All" && ` in ${activeSubject}`}
                {highlightedTermId && (
                  <button
                    type="button"
                    onClick={() => setHighlightedTermId(null)}
                    className="ml-3 font-semibold hover:underline"
                    style={{ color: "oklch(0.55 0.12 264)" }}
                  >
                    Clear RAG highlight
                  </button>
                )}
              </p>
            )}

            {/* Terms list */}
            {isLoading ? (
              <div className="space-y-4">
                {["a", "b", "c", "d", "e", "f"].map((k) => (
                  <Skeleton key={k} className="h-20 w-full rounded-xl" />
                ))}
              </div>
            ) : sortedTerms.length > 0 ? (
              <div className="space-y-3">
                {sortedTerms.map((term) => (
                  <TermCard
                    key={Number(term.id)}
                    term={term}
                    ragHighlighted={term.id === highlightedTermId}
                  />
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
      </div>
    </div>
  );
}
