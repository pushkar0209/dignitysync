import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Loader2,
  Search,
  Sparkles,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useSession } from "../context/SessionContext";
import {
  type GlossaryTerm,
  useAllExamples,
  useAllTerms,
  useLogUsage,
  useSearchGlossary,
} from "../hooks/useQueries";
import { transformToFormal } from "../utils/silentInquiry";
import { linguisticComparisonData, mapSVOtoSOV } from "../utils/syntaxMap";

// ─── Subject colors ────────────────────────────────────────────────────────────
const subjectColors: Record<
  string,
  { bg: string; text: string; border: string }
> = {
  Engineering: {
    bg: "oklch(0.92 0.04 264)",
    text: "oklch(0.3 0.14 264)",
    border: "oklch(0.82 0.08 264)",
  },
  Medical: {
    bg: "oklch(0.92 0.06 160)",
    text: "oklch(0.3 0.14 160)",
    border: "oklch(0.78 0.1 155)",
  },
  Mathematics: {
    bg: "oklch(0.95 0.06 300)",
    text: "oklch(0.35 0.14 300)",
    border: "oklch(0.82 0.1 295)",
  },
  Physics: {
    bg: "oklch(0.93 0.06 210)",
    text: "oklch(0.3 0.14 210)",
    border: "oklch(0.78 0.1 210)",
  },
  Chemistry: {
    bg: "oklch(0.94 0.06 30)",
    text: "oklch(0.4 0.14 30)",
    border: "oklch(0.82 0.1 30)",
  },
  General: {
    bg: "oklch(0.93 0.04 80)",
    text: "oklch(0.4 0.1 70)",
    border: "oklch(0.82 0.08 75)",
  },
};

function SubjectBadge({ subject }: { subject: string }) {
  const colors = subjectColors[subject] || subjectColors.General;
  return (
    <span
      className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-body font-semibold"
      style={{
        background: colors.bg,
        color: colors.text,
        border: `1px solid ${colors.border}`,
      }}
    >
      {subject}
    </span>
  );
}

function GlossaryCard({ term }: { term: GlossaryTerm }) {
  return (
    <Card
      className="overflow-hidden"
      style={{ border: "1px solid oklch(0.88 0.03 264)" }}
    >
      <CardContent className="p-6">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div>
            <h3
              className="font-display text-xl font-bold"
              style={{ color: "oklch(0.22 0.1 264)" }}
            >
              {term.englishTerm}
            </h3>
            <p
              className="font-body text-xs tracking-widest uppercase mt-0.5"
              style={{ color: "oklch(0.55 0.08 264)" }}
            >
              English Term
            </p>
          </div>
          <SubjectBadge subject={term.subject} />
        </div>

        <div
          className="p-4 rounded-xl mb-4"
          style={{ background: "oklch(0.95 0.04 264)" }}
        >
          <p
            className="telugu-script text-2xl font-bold mb-1"
            style={{ color: "oklch(0.25 0.12 264)" }}
          >
            {term.teluguScript}
          </p>
          <p
            className="font-body text-sm italic"
            style={{ color: "oklch(0.45 0.08 264)" }}
          >
            {term.teluguTranslit}
          </p>
        </div>

        <p
          className="font-body text-sm leading-relaxed mb-4"
          style={{ color: "oklch(0.35 0.07 264)" }}
        >
          {term.definition}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div
            className="p-3 rounded-lg"
            style={{
              background: "oklch(0.97 0.01 264)",
              border: "1px solid oklch(0.9 0.03 264)",
            }}
          >
            <p
              className="font-body text-[10px] uppercase tracking-widest font-semibold mb-1"
              style={{ color: "oklch(0.55 0.08 264)" }}
            >
              English Example
            </p>
            <p
              className="font-body text-xs leading-relaxed italic"
              style={{ color: "oklch(0.3 0.07 264)" }}
            >
              "{term.exampleEnglish}"
            </p>
          </div>
          <div
            className="p-3 rounded-lg"
            style={{
              background: "oklch(0.95 0.04 264)",
              border: "1px solid oklch(0.88 0.05 264)",
            }}
          >
            <p
              className="font-body text-[10px] uppercase tracking-widest font-semibold mb-1"
              style={{ color: "oklch(0.45 0.1 264)" }}
            >
              Telugu Example
            </p>
            <p
              className="telugu-script text-sm leading-relaxed"
              style={{ color: "oklch(0.3 0.1 264)" }}
            >
              {term.exampleTelugu}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// ─── Tab 1: Silent Inquiry Mask ────────────────────────────────────────────────
function SilentInquiryTab() {
  const [input, setInput] = useState("");
  const [result, setResult] = useState<ReturnType<
    typeof transformToFormal
  > | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [examplesOpen, setExamplesOpen] = useState(false);
  const { data: examples, isLoading: examplesLoading } = useAllExamples();
  const { mutate: logUsage } = useLogUsage();
  const { sessionId } = useSession();

  const handleTransform = () => {
    if (!input.trim()) {
      toast.error("Please enter some text to transform");
      return;
    }
    setIsProcessing(true);
    setTimeout(() => {
      const transformed = transformToFormal(input);
      setResult(transformed);
      setIsProcessing(false);
      logUsage({
        feature: "SilentInquiry",
        termQueried: input.slice(0, 100),
        sessionId,
      });
      toast.success(
        "Text successfully re-registered to formal academic English",
      );
    }, 600);
  };

  return (
    <div className="space-y-6">
      {/* Explanation */}
      <div
        className="p-5 rounded-xl"
        style={{
          background: "oklch(0.95 0.04 264)",
          border: "1px solid oklch(0.88 0.06 264)",
        }}
      >
        <p
          className="font-body text-sm leading-relaxed"
          style={{ color: "oklch(0.35 0.08 264)" }}
        >
          <strong
            className="font-semibold"
            style={{ color: "oklch(0.28 0.12 264)" }}
          >
            The Silent Inquiry Mask
          </strong>{" "}
          transforms your authentic voice into formal academic English —
          preserving your dignity in scholarly environments. Type your question
          in informal English, Telugu, Hindi, or code-mixed language.
        </p>
      </div>

      {/* Input */}
      <div className="space-y-3">
        <label
          htmlFor="silent-inquiry-input"
          className="font-body text-sm font-semibold"
          style={{ color: "oklch(0.28 0.1 264)" }}
        >
          Your Question (any register or language)
        </label>
        <Textarea
          id="silent-inquiry-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={`e.g. "I have a doubt in this topic" or "sir ye reaction kaise hota hai" or "This experiment worked out just fine"`}
          className="font-body text-sm min-h-[120px] resize-none"
          style={{ borderColor: "oklch(0.85 0.04 264)" }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey))
              handleTransform();
          }}
        />
        <p
          className="font-body text-xs"
          style={{ color: "oklch(0.55 0.06 264)" }}
        >
          Press Ctrl+Enter or ⌘+Enter to transform
        </p>
      </div>

      <Button
        onClick={handleTransform}
        disabled={isProcessing || !input.trim()}
        className="font-body font-semibold w-full sm:w-auto"
        style={{
          background: "oklch(0.28 0.14 264)",
          color: "oklch(0.98 0.005 264)",
        }}
      >
        {isProcessing ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Re-registering...
          </>
        ) : (
          <>
            <Sparkles className="mr-2 h-4 w-4" />
            Transform to Formal Academic English
          </>
        )}
      </Button>

      {/* Result */}
      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.4 }}
          >
            <Card style={{ border: "2px solid oklch(0.82 0.16 68 / 0.4)" }}>
              <CardContent className="p-6 space-y-4">
                <div className="flex items-center gap-2">
                  <CheckCircle2
                    className="h-5 w-5"
                    style={{ color: "oklch(0.55 0.15 185)" }}
                  />
                  <h3
                    className="font-body font-semibold text-sm"
                    style={{ color: "oklch(0.22 0.1 264)" }}
                  >
                    Formal Academic English
                  </h3>
                </div>

                <div
                  className="p-5 rounded-xl"
                  style={{
                    background: "oklch(0.97 0.015 80)",
                    border: "1px solid oklch(0.88 0.05 68)",
                  }}
                >
                  <p
                    className="font-display text-lg leading-relaxed"
                    style={{ color: "oklch(0.22 0.1 264)" }}
                  >
                    "{result.formalText}"
                  </p>
                </div>

                {/* Operations */}
                <div>
                  <p
                    className="font-body text-xs font-semibold uppercase tracking-widest mb-2"
                    style={{ color: "oklch(0.5 0.08 264)" }}
                  >
                    Linguistic Operations Applied
                  </p>
                  <div className="space-y-1.5">
                    {result.operations.map((op) => (
                      <div key={op} className="flex items-start gap-2">
                        <ArrowRight
                          className="h-3.5 w-3.5 flex-shrink-0 mt-0.5"
                          style={{ color: "oklch(0.65 0.12 264)" }}
                        />
                        <p
                          className="font-body text-xs leading-relaxed"
                          style={{ color: "oklch(0.4 0.07 264)" }}
                        >
                          {op}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Examples from backend */}
      <Collapsible open={examplesOpen} onOpenChange={setExamplesOpen}>
        <CollapsibleTrigger asChild>
          <Button
            variant="outline"
            className="w-full font-body justify-between"
            style={{
              borderColor: "oklch(0.85 0.04 264)",
              color: "oklch(0.35 0.1 264)",
            }}
          >
            See Register Transfer Examples
            <ChevronDown
              className={`h-4 w-4 transition-transform ${examplesOpen ? "rotate-180" : ""}`}
            />
          </Button>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <div className="pt-4 space-y-3">
            {examplesLoading ? (
              ["a", "b", "c"].map((k) => (
                <Skeleton key={k} className="h-24 w-full rounded-xl" />
              ))
            ) : examples && examples.length > 0 ? (
              examples.map((ex) => (
                <Card
                  key={Number(ex.id)}
                  style={{ border: "1px solid oklch(0.9 0.03 264)" }}
                >
                  <CardContent className="p-5">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
                      <div>
                        <p
                          className="font-body text-[10px] uppercase tracking-widest font-semibold mb-1.5"
                          style={{ color: "oklch(0.55 0.08 264)" }}
                        >
                          Informal Input
                        </p>
                        <p
                          className="font-body text-sm italic"
                          style={{ color: "oklch(0.5 0.07 264)" }}
                        >
                          "{ex.informalText}"
                        </p>
                      </div>
                      <div>
                        <p
                          className="font-body text-[10px] uppercase tracking-widest font-semibold mb-1.5"
                          style={{ color: "oklch(0.45 0.12 264)" }}
                        >
                          Formal Output
                        </p>
                        <p
                          className="font-body text-sm font-medium"
                          style={{ color: "oklch(0.25 0.1 264)" }}
                        >
                          "{ex.formalText}"
                        </p>
                      </div>
                    </div>
                    <div className="mt-3 flex items-center gap-2">
                      <Badge
                        className="font-body text-[10px] font-semibold"
                        style={{
                          background: "oklch(0.92 0.05 264)",
                          color: "oklch(0.3 0.12 264)",
                          border: "1px solid oklch(0.82 0.08 264)",
                        }}
                      >
                        {ex.operation}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <p
                className="font-body text-sm text-center py-4"
                style={{ color: "oklch(0.55 0.06 264)" }}
              >
                No examples loaded. The backend is populating examples.
              </p>
            )}
          </div>
        </CollapsibleContent>
      </Collapsible>
    </div>
  );
}

// ─── Tab 2: Syntactical Mapping ────────────────────────────────────────────────
function SyntaxMapTab() {
  const [input, setInput] = useState("");
  const [result, setResult] = useState<ReturnType<typeof mapSVOtoSOV> | null>(
    null,
  );
  const [isProcessing, setIsProcessing] = useState(false);
  const { mutate: logUsage } = useLogUsage();
  const { sessionId } = useSession();

  const handleMap = () => {
    if (!input.trim()) {
      toast.error("Please enter a sentence to analyze");
      return;
    }
    setIsProcessing(true);
    setTimeout(() => {
      const mapped = mapSVOtoSOV(input);
      setResult(mapped);
      setIsProcessing(false);
      logUsage({
        feature: "SyntaxMap",
        termQueried: input.slice(0, 100),
        sessionId,
      });
      if (!mapped) {
        toast.error(
          "Could not parse clear SVO structure. Try: 'The professor explains the theorem'",
        );
      } else {
        toast.success("Syntactical mapping complete");
      }
    }, 500);
  };

  return (
    <div className="space-y-6">
      {/* Explanation */}
      <div
        className="p-5 rounded-xl"
        style={{
          background: "oklch(0.93 0.06 185 / 0.2)",
          border: "1px solid oklch(0.7 0.1 185 / 0.3)",
        }}
      >
        <p
          className="font-body text-sm leading-relaxed"
          style={{ color: "oklch(0.35 0.08 264)" }}
        >
          <strong
            className="font-semibold"
            style={{ color: "oklch(0.28 0.12 264)" }}
          >
            The Syntactical Mapping Engine
          </strong>{" "}
          converts English SVO (Subject-Verb-Object) sentences into Telugu SOV
          cognitive order. This reduces processing load — your brain stops
          fighting the language structure and focuses on the content.
        </p>
      </div>

      {/* Input */}
      <div className="space-y-3">
        <label
          htmlFor="syntax-map-input"
          className="font-body text-sm font-semibold"
          style={{ color: "oklch(0.28 0.1 264)" }}
        >
          English Sentence (SVO order)
        </label>
        <Textarea
          id="syntax-map-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={`e.g. "The professor explains the theorem" or "The student submits the assignment" or "The reaction produces heat"`}
          className="font-body text-sm min-h-[100px] resize-none"
          style={{ borderColor: "oklch(0.85 0.04 264)" }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) handleMap();
          }}
        />
      </div>

      <Button
        onClick={handleMap}
        disabled={isProcessing || !input.trim()}
        className="font-body font-semibold w-full sm:w-auto"
        style={{
          background: "oklch(0.55 0.15 185)",
          color: "oklch(0.98 0.005 185)",
        }}
      >
        {isProcessing ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Mapping...
          </>
        ) : (
          <>
            <ArrowRight className="mr-2 h-4 w-4" />
            Map Structure (SVO → SOV)
          </>
        )}
      </Button>

      {/* Result */}
      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="space-y-4"
          >
            {/* Structural annotation */}
            <Card style={{ border: "2px solid oklch(0.7 0.1 185 / 0.4)" }}>
              <CardHeader className="pb-3">
                <CardTitle
                  className="font-body text-sm font-semibold"
                  style={{ color: "oklch(0.22 0.1 264)" }}
                >
                  Structural Analysis
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0 space-y-4">
                {/* SVO - Original */}
                <div>
                  <p
                    className="font-body text-[10px] uppercase tracking-widest font-semibold mb-2"
                    style={{ color: "oklch(0.55 0.08 264)" }}
                  >
                    English (SVO) — Original
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <div className="flex flex-col items-center">
                      <span
                        className="px-4 py-2.5 rounded-lg font-body text-sm font-semibold"
                        style={{
                          background: "oklch(0.9 0.05 264)",
                          color: "oklch(0.28 0.14 264)",
                        }}
                      >
                        {result.subject}
                      </span>
                      <span
                        className="font-body text-[10px] mt-1 font-semibold"
                        style={{ color: "oklch(0.55 0.1 264)" }}
                      >
                        SUBJECT
                      </span>
                    </div>
                    <div className="flex items-center pt-2 text-muted-foreground">
                      →
                    </div>
                    <div className="flex flex-col items-center">
                      <span
                        className="px-4 py-2.5 rounded-lg font-body text-sm font-semibold"
                        style={{
                          background: "oklch(0.92 0.06 185)",
                          color: "oklch(0.28 0.14 185)",
                        }}
                      >
                        {result.verb}
                      </span>
                      <span
                        className="font-body text-[10px] mt-1 font-semibold"
                        style={{ color: "oklch(0.45 0.1 185)" }}
                      >
                        VERB
                      </span>
                    </div>
                    <div className="flex items-center pt-2 text-muted-foreground">
                      →
                    </div>
                    <div className="flex flex-col items-center">
                      <span
                        className="px-4 py-2.5 rounded-lg font-body text-sm font-semibold"
                        style={{
                          background: "oklch(0.93 0.06 60)",
                          color: "oklch(0.35 0.14 60)",
                        }}
                      >
                        {result.object || "(no object)"}
                      </span>
                      <span
                        className="font-body text-[10px] mt-1 font-semibold"
                        style={{ color: "oklch(0.5 0.1 60)" }}
                      >
                        OBJECT
                      </span>
                    </div>
                  </div>
                </div>

                <div
                  className="border-t"
                  style={{ borderColor: "oklch(0.9 0.03 264)" }}
                />

                {/* SOV - Telugu */}
                <div>
                  <p
                    className="font-body text-[10px] uppercase tracking-widest font-semibold mb-2"
                    style={{ color: "oklch(0.45 0.12 264)" }}
                  >
                    Telugu Cognitive Order (SOV)
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <div className="flex flex-col items-center">
                      <span
                        className="px-4 py-2.5 rounded-lg font-body text-sm font-semibold"
                        style={{
                          background: "oklch(0.9 0.05 264)",
                          color: "oklch(0.28 0.14 264)",
                        }}
                      >
                        {result.subject}
                      </span>
                      <span
                        className="font-body text-[10px] mt-1 font-semibold"
                        style={{ color: "oklch(0.55 0.1 264)" }}
                      >
                        కర్త (Subject)
                      </span>
                    </div>
                    <div className="flex items-center pt-2 text-muted-foreground">
                      →
                    </div>
                    <div className="flex flex-col items-center">
                      <span
                        className="px-4 py-2.5 rounded-lg font-body text-sm font-semibold"
                        style={{
                          background: "oklch(0.93 0.06 60)",
                          color: "oklch(0.35 0.14 60)",
                        }}
                      >
                        {result.object || "(implied)"}
                      </span>
                      <span
                        className="font-body text-[10px] mt-1 font-semibold"
                        style={{ color: "oklch(0.5 0.1 60)" }}
                      >
                        కర్మ (Object)
                      </span>
                    </div>
                    <div className="flex items-center pt-2 text-muted-foreground">
                      →
                    </div>
                    <div className="flex flex-col items-center">
                      <span
                        className="px-4 py-2.5 rounded-lg font-body text-sm font-semibold border-2"
                        style={{
                          background: "oklch(0.92 0.06 185)",
                          color: "oklch(0.28 0.14 185)",
                          borderColor: "oklch(0.65 0.12 185)",
                        }}
                      >
                        {result.verb}
                      </span>
                      <span
                        className="font-body text-[10px] mt-1 font-semibold"
                        style={{ color: "oklch(0.45 0.1 185)" }}
                      >
                        క్రియ (Verb) ← End
                      </span>
                    </div>
                  </div>
                </div>

                {/* Annotations */}
                <div
                  className="p-4 rounded-xl space-y-2"
                  style={{ background: "oklch(0.97 0.02 264)" }}
                >
                  <p
                    className="font-body text-xs leading-relaxed"
                    style={{ color: "oklch(0.4 0.08 264)" }}
                  >
                    <strong>Cognitive benefit:</strong> {result.verbAnnotation}
                  </p>
                  <p
                    className="font-body text-xs leading-relaxed"
                    style={{ color: "oklch(0.4 0.08 264)" }}
                  >
                    <strong>Object position:</strong> {result.objectAnnotation}
                  </p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Structural Comparison Table */}
      <div>
        <h3
          className="font-body text-sm font-semibold mb-3"
          style={{ color: "oklch(0.28 0.1 264)" }}
        >
          English vs Telugu — Structural Comparison
        </h3>
        <div
          className="overflow-x-auto rounded-xl border"
          style={{ borderColor: "oklch(0.88 0.04 264)" }}
        >
          <table className="w-full text-sm font-body">
            <thead>
              <tr style={{ background: "oklch(0.28 0.14 264)" }}>
                <th
                  className="px-4 py-3 text-left text-xs tracking-widest uppercase font-semibold"
                  style={{ color: "oklch(0.85 0.05 264)" }}
                >
                  Feature
                </th>
                <th
                  className="px-4 py-3 text-left text-xs tracking-widest uppercase font-semibold"
                  style={{ color: "oklch(0.85 0.05 264)" }}
                >
                  English
                </th>
                <th
                  className="px-4 py-3 text-left text-xs tracking-widest uppercase font-semibold"
                  style={{ color: "oklch(0.9 0.08 68)" }}
                >
                  Telugu / Dravidian
                </th>
              </tr>
            </thead>
            <tbody>
              {linguisticComparisonData.map((row, rowIdx) => (
                <tr
                  key={row.feature}
                  style={{
                    background:
                      rowIdx % 2 === 0
                        ? "oklch(0.995 0.002 80)"
                        : "oklch(0.97 0.015 80)",
                  }}
                >
                  <td
                    className="px-4 py-3 font-semibold text-xs"
                    style={{ color: "oklch(0.35 0.1 264)" }}
                  >
                    {row.feature}
                  </td>
                  <td
                    className="px-4 py-3 text-xs"
                    style={{ color: "oklch(0.45 0.07 264)" }}
                  >
                    {row.english}
                  </td>
                  <td
                    className="px-4 py-3 text-xs font-medium"
                    style={{ color: "oklch(0.4 0.1 264)" }}
                  >
                    {row.telugu}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ─── Tab 3: Bilingual Glossary ─────────────────────────────────────────────────
const SUBJECTS = [
  "All",
  "Engineering",
  "Medical",
  "Mathematics",
  "Physics",
  "Chemistry",
  "General",
];

function GlossaryTab() {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [activeSubject, setActiveSubject] = useState("All");
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { mutate: logUsage } = useLogUsage();
  const { sessionId } = useSession();

  const handleQueryChange = useCallback(
    (value: string) => {
      setQuery(value);
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        setDebouncedQuery(value);
        if (value.trim()) {
          logUsage({
            feature: "GlossaryLookup",
            termQueried: value.slice(0, 100),
            sessionId,
          });
        }
      }, 400);
    },
    [logUsage, sessionId],
  );

  const { data: searchResults, isLoading: searchLoading } =
    useSearchGlossary(debouncedQuery);
  const { data: allTerms, isLoading: allLoading } = useAllTerms();

  const displayedTerms: GlossaryTerm[] = (() => {
    if (debouncedQuery.trim()) {
      return searchResults || [];
    }
    if (!allTerms) return [];
    if (activeSubject === "All") return allTerms;
    return allTerms.filter((t) => t.subject === activeSubject);
  })();

  const isLoading = debouncedQuery.trim() ? searchLoading : allLoading;

  return (
    <div className="space-y-5">
      {/* Explanation */}
      <div
        className="p-5 rounded-xl"
        style={{
          background: "oklch(0.94 0.06 60 / 0.2)",
          border: "1px solid oklch(0.82 0.12 60 / 0.3)",
        }}
      >
        <p
          className="font-body text-sm leading-relaxed"
          style={{ color: "oklch(0.35 0.08 264)" }}
        >
          <strong
            className="font-semibold"
            style={{ color: "oklch(0.28 0.12 264)" }}
          >
            Bilingual Glossary Injector
          </strong>{" "}
          — Search for any technical term in English or Telugu. Receive instant
          bilingual definitions with transliterations and example sentences from
          your course context.
        </p>
      </div>

      {/* Search */}
      <div className="relative">
        <Search
          className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4"
          style={{ color: "oklch(0.55 0.08 264)" }}
        />
        <Input
          value={query}
          onChange={(e) => handleQueryChange(e.target.value)}
          placeholder="Enter a technical term in English or Telugu..."
          className="pl-10 font-body text-sm"
          style={{ borderColor: "oklch(0.85 0.04 264)" }}
        />
      </div>

      {/* Subject filter */}
      {!debouncedQuery.trim() && (
        <div className="flex flex-wrap gap-2">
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
            </button>
          ))}
        </div>
      )}

      {/* Results */}
      {isLoading ? (
        <div className="space-y-4">
          {["a", "b", "c"].map((k) => (
            <Skeleton key={k} className="h-48 w-full rounded-xl" />
          ))}
        </div>
      ) : displayedTerms.length > 0 ? (
        <div className="space-y-4">
          <p
            className="font-body text-xs"
            style={{ color: "oklch(0.55 0.06 264)" }}
          >
            {displayedTerms.length} term{displayedTerms.length !== 1 ? "s" : ""}{" "}
            found
          </p>
          {displayedTerms.map((term) => (
            <GlossaryCard key={Number(term.id)} term={term} />
          ))}
        </div>
      ) : debouncedQuery.trim() ? (
        <div
          className="p-10 rounded-xl text-center"
          style={{
            background: "oklch(0.97 0.015 80)",
            border: "1px dashed oklch(0.85 0.04 264)",
          }}
        >
          <p
            className="font-body text-base font-medium mb-2"
            style={{ color: "oklch(0.35 0.08 264)" }}
          >
            No terms found for "{debouncedQuery}"
          </p>
          <p
            className="font-body text-sm"
            style={{ color: "oklch(0.55 0.06 264)" }}
          >
            Try searching for:{" "}
            <em>Capacitor, Osmosis, Vector, Enzyme, Integral, Atom</em>
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {["a", "b", "c"].map((k) => (
            <Skeleton key={k} className="h-48 w-full rounded-xl" />
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Main TryIt Page ───────────────────────────────────────────────────────────
export default function TryItPage() {
  return (
    <div className="py-12" style={{ background: "oklch(0.985 0.005 80)" }}>
      <div className="container mx-auto px-4 lg:px-6 max-w-4xl">
        {/* Header */}
        <motion.div
          className="mb-10"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <p
            className="font-body text-xs tracking-widest uppercase font-semibold mb-3"
            style={{ color: "oklch(0.55 0.12 264)" }}
          >
            Interactive Prototype
          </p>
          <h1
            className="font-display text-4xl md:text-5xl font-bold mb-4"
            style={{ color: "oklch(0.22 0.1 264)" }}
          >
            Try DignitySync
          </h1>
          <p
            className="font-body text-base leading-relaxed"
            style={{ color: "oklch(0.45 0.07 264)" }}
          >
            Experience all three DignitySync features. All processing happens
            locally — your linguistic identity is private and protected.
          </p>
        </motion.div>

        {/* Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15 }}
        >
          <Tabs defaultValue="silent-inquiry" className="w-full">
            <TabsList
              className="w-full h-auto p-1.5 mb-8 rounded-xl flex-wrap gap-1"
              style={{ background: "oklch(0.92 0.04 264)" }}
            >
              <TabsTrigger
                value="silent-inquiry"
                className="flex-1 font-body text-sm font-semibold data-[state=active]:shadow-indigo py-3"
                style={{
                  color: "oklch(0.4 0.1 264)",
                }}
              >
                🎭 Silent Inquiry Mask
              </TabsTrigger>
              <TabsTrigger
                value="syntax-map"
                className="flex-1 font-body text-sm font-semibold py-3"
                style={{ color: "oklch(0.4 0.1 264)" }}
              >
                🔄 Syntactical Mapping
              </TabsTrigger>
              <TabsTrigger
                value="glossary"
                className="flex-1 font-body text-sm font-semibold py-3"
                style={{ color: "oklch(0.4 0.1 264)" }}
              >
                📚 Bilingual Glossary
              </TabsTrigger>
            </TabsList>

            <TabsContent value="silent-inquiry">
              <SilentInquiryTab />
            </TabsContent>
            <TabsContent value="syntax-map">
              <SyntaxMapTab />
            </TabsContent>
            <TabsContent value="glossary">
              <GlossaryTab />
            </TabsContent>
          </Tabs>
        </motion.div>
      </div>
    </div>
  );
}
