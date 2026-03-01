import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  AlertTriangle,
  BookOpen,
  Brain,
  Cpu,
  DollarSign,
  HeartPulse,
  TrendingDown,
  Users,
} from "lucide-react";
import { motion } from "motion/react";
import type { Variants } from "motion/react";
import { linguisticComparisonData } from "../utils/syntaxMap";

const containerVariants: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
};
const itemVariants: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] },
  },
};

interface StatCompareCardProps {
  icon: React.ElementType;
  title: string;
  regional: string;
  english: string;
  regionalLabel?: string;
  englishLabel?: string;
  severity?: "critical" | "high" | "moderate";
}

function StatCompareCard({
  icon: Icon,
  title,
  regional,
  english,
  regionalLabel = "Regional-Medium",
  englishLabel = "English-Medium",
  severity = "high",
}: StatCompareCardProps) {
  const regionalPct = Number.parseFloat(regional.replace("%", ""));
  const englishPct = Number.parseFloat(english.replace(/[^0-9.]/g, ""));
  const hasBar = !Number.isNaN(regionalPct) && !Number.isNaN(englishPct);

  return (
    <Card
      className="overflow-hidden"
      style={{ border: "1px solid oklch(0.88 0.04 264)" }}
    >
      <CardContent className="p-6">
        <div className="flex items-center gap-3 mb-4">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{
              background:
                severity === "critical"
                  ? "oklch(0.94 0.06 30)"
                  : severity === "high"
                    ? "oklch(0.93 0.06 264)"
                    : "oklch(0.93 0.04 264)",
            }}
          >
            <Icon
              className="h-5 w-5"
              style={{
                color:
                  severity === "critical"
                    ? "oklch(0.5 0.18 30)"
                    : severity === "high"
                      ? "oklch(0.38 0.16 264)"
                      : "oklch(0.42 0.12 264)",
              }}
            />
          </div>
          <h3
            className="font-body text-sm font-semibold leading-snug"
            style={{ color: "oklch(0.28 0.1 264)" }}
          >
            {title}
          </h3>
        </div>

        <div className="space-y-3">
          <div>
            <div className="flex justify-between items-center mb-1.5">
              <span
                className="font-body text-xs font-medium"
                style={{ color: "oklch(0.5 0.1 264)" }}
              >
                {regionalLabel}
              </span>
              <span
                className="font-display text-lg font-bold"
                style={{
                  color:
                    severity === "critical"
                      ? "oklch(0.45 0.2 27)"
                      : "oklch(0.38 0.18 264)",
                }}
              >
                {regional}
              </span>
            </div>
            {hasBar && (
              <div
                className="h-2 rounded-full overflow-hidden"
                style={{ background: "oklch(0.9 0.03 264)" }}
              >
                <motion.div
                  className="h-full rounded-full"
                  initial={{ width: 0 }}
                  whileInView={{ width: `${Math.min(regionalPct, 100)}%` }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                  style={{
                    background:
                      severity === "critical"
                        ? "linear-gradient(90deg, oklch(0.55 0.2 27), oklch(0.45 0.22 20))"
                        : "linear-gradient(90deg, oklch(0.38 0.16 264), oklch(0.28 0.14 264))",
                  }}
                />
              </div>
            )}
          </div>

          <div>
            <div className="flex justify-between items-center mb-1.5">
              <span
                className="font-body text-xs font-medium"
                style={{ color: "oklch(0.5 0.1 185)" }}
              >
                {englishLabel}
              </span>
              <span
                className="font-display text-lg font-bold"
                style={{ color: "oklch(0.38 0.15 185)" }}
              >
                {english}
              </span>
            </div>
            {hasBar && (
              <div
                className="h-2 rounded-full overflow-hidden"
                style={{ background: "oklch(0.9 0.05 185)" }}
              >
                <motion.div
                  className="h-full rounded-full"
                  initial={{ width: 0 }}
                  whileInView={{ width: `${Math.min(englishPct, 100)}%` }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8, ease: "easeOut", delay: 0.15 }}
                  style={{
                    background:
                      "linear-gradient(90deg, oklch(0.55 0.16 185), oklch(0.42 0.18 175))",
                  }}
                />
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

const registerExamples = [
  {
    informal: "This experiment worked out just fine.",
    formal: "This experiment was successful.",
    operation: "Rephrasing for precision",
  },
  {
    informal: "I have a doubt in this topic.",
    formal: "I require clarification on this subject.",
    operation: "Lexical substitution",
  },
  {
    informal: "I'm going to market, tum bhi chalo na.",
    formal: "I am proceeding to the market; would you care to join?",
    operation: "Code-mixed normalization",
  },
  {
    informal: "The results haven't been written yet.",
    formal: "The findings have not been documented.",
    operation: "Passive construction + Advanced vocabulary",
  },
];

const solutionPillars = [
  {
    icon: Brain,
    title: "Bhashini ASR Pipeline",
    subtitle: "Real-Time Voice Processing",
    description:
      "Bhashini's ULCA streaming WebSocket APIs transcribe live lectures across 22 Indian languages in under 1 second per sentence. Voice Activity Detection ensures only meaningful speech is processed.",
    color: "oklch(0.28 0.14 264)",
    bg: "oklch(0.93 0.04 264)",
  },
  {
    icon: Cpu,
    title: "On-Device SLM (Phi-3-mini)",
    subtitle: "Privacy-First Inference",
    description:
      "Sensitive register transformations are performed locally using Phi-3-mini (3.8B parameters), optimized via ONNX Runtime Web and WebGPU. Student data never leaves their device.",
    color: "oklch(0.55 0.15 185)",
    bg: "oklch(0.92 0.06 185 / 0.25)",
  },
  {
    icon: BookOpen,
    title: "RAG Glossary Engine",
    subtitle: "Contextual Technical Definitions",
    description:
      "Retrieval-Augmented Generation retrieves definitions from course-specific materials. LaBSE embeddings map Telugu queries to English textbook segments with 92% retrieval accuracy.",
    color: "oklch(0.65 0.18 60)",
    bg: "oklch(0.94 0.06 60 / 0.2)",
  },
];

export default function ImpactPage() {
  return (
    <div className="py-12" style={{ background: "oklch(0.985 0.005 80)" }}>
      <div className="container mx-auto px-4 lg:px-6 max-w-5xl">
        {/* Header */}
        <motion.div
          className="mb-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <p
            className="font-body text-xs tracking-widest uppercase font-semibold mb-3"
            style={{ color: "oklch(0.55 0.12 264)" }}
          >
            Research & Data
          </p>
          <h1
            className="font-display text-4xl md:text-5xl font-bold mb-5"
            style={{ color: "oklch(0.22 0.1 264)" }}
          >
            The Crisis We're Solving
          </h1>
          <p
            className="font-body text-base leading-relaxed max-w-2xl"
            style={{ color: "oklch(0.45 0.07 264)" }}
          >
            Empirical data from Hyderabad and the broader Telangana region
            reveals a systemic failure at the intersection of linguistic
            heritage and higher education — with devastating consequences.
          </p>
        </motion.div>

        {/* Academic Performance Stats */}
        <section className="mb-14">
          <motion.h2
            className="font-display text-2xl font-bold mb-6"
            style={{ color: "oklch(0.25 0.1 264)" }}
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            Academic & Health Metrics
          </motion.h2>
          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 gap-4"
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-60px" }}
          >
            <motion.div variants={itemVariants}>
              <StatCompareCard
                icon={TrendingDown}
                title="First-Year Engineering Dropout Rate"
                regional="34.7%"
                english="~12.5%"
                severity="critical"
              />
            </motion.div>
            <motion.div variants={itemVariants}>
              <StatCompareCard
                icon={Users}
                title="Severe Academic Distress Rate"
                regional="58.3%"
                english="~17.5%"
                severity="critical"
              />
            </motion.div>
            <motion.div variants={itemVariants}>
              <StatCompareCard
                icon={Brain}
                title="Technical Vocabulary Struggle"
                regional="72.4%"
                english="<20%"
                severity="high"
              />
            </motion.div>
            <motion.div variants={itemVariants}>
              <StatCompareCard
                icon={HeartPulse}
                title="Clinically Significant Anxiety (PHQ-9 ≥10)"
                regional="58%"
                english="28%"
                severity="high"
              />
            </motion.div>
            <motion.div variants={itemVariants}>
              <StatCompareCard
                icon={AlertTriangle}
                title="GPA Deficit (on 4.0 Scale)"
                regional="–1.8 pts"
                english="Baseline"
                severity="moderate"
                regionalLabel="Regional-Medium Students"
                englishLabel="English-Medium Baseline"
              />
            </motion.div>
            <motion.div variants={itemVariants}>
              <Card style={{ border: "1px solid oklch(0.88 0.04 264)" }}>
                <CardContent className="p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center"
                      style={{ background: "oklch(0.94 0.05 280)" }}
                    >
                      <Users
                        className="h-5 w-5"
                        style={{ color: "oklch(0.42 0.14 280)" }}
                      />
                    </div>
                    <h3
                      className="font-body text-sm font-semibold"
                      style={{ color: "oklch(0.28 0.1 264)" }}
                    >
                      Linguistic Barrier Identification
                    </h3>
                  </div>
                  <div className="text-center py-2">
                    <p
                      className="font-display text-5xl font-bold mb-2"
                      style={{ color: "oklch(0.35 0.16 264)" }}
                    >
                      61.6%
                    </p>
                    <p
                      className="font-body text-sm"
                      style={{ color: "oklch(0.45 0.07 264)" }}
                    >
                      of regional-language students identify linguistic
                      background as a significant obstacle to acquiring
                      communicative competence
                    </p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </motion.div>
        </section>

        {/* Economic Fallout */}
        <section className="mb-14">
          <motion.h2
            className="font-display text-2xl font-bold mb-6"
            style={{ color: "oklch(0.25 0.1 264)" }}
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            The Economic Fallout
          </motion.h2>
          <motion.div
            className="grid grid-cols-1 sm:grid-cols-3 gap-4"
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            {[
              {
                icon: DollarSign,
                value: "62%",
                label:
                  "of dropouts remain unemployed, perpetuating intergenerational poverty",
                color: "oklch(0.55 0.18 30)",
                bg: "oklch(0.94 0.05 30)",
              },
              {
                icon: Users,
                value: "43%",
                label:
                  "of rural families enter debt to afford higher education",
                color: "oklch(0.42 0.15 264)",
                bg: "oklch(0.93 0.04 264)",
              },
              {
                icon: HeartPulse,
                value: "91%",
                label:
                  "rise in antidepressant prescriptions among 18–25 age group",
                color: "oklch(0.48 0.18 340)",
                bg: "oklch(0.94 0.05 340)",
              },
            ].map((item) => (
              <motion.div key={item.value} variants={itemVariants}>
                <Card style={{ border: "1px solid oklch(0.88 0.04 264)" }}>
                  <CardContent className="p-6 text-center">
                    <div
                      className="w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-4"
                      style={{ background: item.bg }}
                    >
                      <item.icon
                        className="h-6 w-6"
                        style={{ color: item.color }}
                      />
                    </div>
                    <p
                      className="font-display text-4xl font-bold mb-3"
                      style={{ color: item.color }}
                    >
                      {item.value}
                    </p>
                    <p
                      className="font-body text-xs leading-relaxed"
                      style={{ color: "oklch(0.45 0.07 264)" }}
                    >
                      {item.label}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </section>

        {/* Linguistic Comparison */}
        <section className="mb-14">
          <motion.h2
            className="font-display text-2xl font-bold mb-2"
            style={{ color: "oklch(0.25 0.1 264)" }}
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            Structural Linguistic Divergence
          </motion.h2>
          <p
            className="font-body text-sm mb-6"
            style={{ color: "oklch(0.5 0.07 264)" }}
          >
            The cognitive load arises from structural divergence between English
            (SVO) and Dravidian languages (SOV)
          </p>
          <motion.div
            className="overflow-x-auto rounded-2xl border shadow-indigo"
            style={{ borderColor: "oklch(0.85 0.05 264)" }}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <table className="w-full text-sm font-body">
              <thead>
                <tr style={{ background: "oklch(0.28 0.14 264)" }}>
                  <th
                    className="px-5 py-4 text-left text-xs tracking-widest uppercase font-semibold"
                    style={{ color: "oklch(0.82 0.05 264)" }}
                  >
                    Feature
                  </th>
                  <th
                    className="px-5 py-4 text-left text-xs tracking-widest uppercase font-semibold"
                    style={{ color: "oklch(0.82 0.05 264)" }}
                  >
                    English (Target)
                  </th>
                  <th
                    className="px-5 py-4 text-left text-xs tracking-widest uppercase font-semibold"
                    style={{ color: "oklch(0.9 0.1 68)" }}
                  >
                    Telugu / Dravidian (Source)
                  </th>
                </tr>
              </thead>
              <tbody>
                {linguisticComparisonData.map((row, idx) => (
                  <tr
                    key={row.feature}
                    style={{
                      background:
                        idx % 2 === 0
                          ? "oklch(0.995 0.002 80)"
                          : "oklch(0.97 0.015 80)",
                    }}
                  >
                    <td
                      className="px-5 py-3.5 font-semibold text-xs"
                      style={{ color: "oklch(0.32 0.1 264)" }}
                    >
                      {row.feature}
                    </td>
                    <td
                      className="px-5 py-3.5 text-xs"
                      style={{ color: "oklch(0.45 0.07 264)" }}
                    >
                      {row.english}
                    </td>
                    <td
                      className="px-5 py-3.5 text-xs font-medium"
                      style={{ color: "oklch(0.38 0.1 264)" }}
                    >
                      {row.telugu}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </motion.div>
        </section>

        {/* Register Examples */}
        <section className="mb-14">
          <motion.h2
            className="font-display text-2xl font-bold mb-2"
            style={{ color: "oklch(0.25 0.1 264)" }}
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            Register Transformation Examples
          </motion.h2>
          <p
            className="font-body text-sm mb-6"
            style={{ color: "oklch(0.5 0.07 264)" }}
          >
            From restricted code (vernacular informal) to elaborated code
            (academic formal)
          </p>
          <motion.div
            className="space-y-3"
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            {registerExamples.map((ex) => (
              <motion.div key={ex.informal} variants={itemVariants}>
                <Card style={{ border: "1px solid oklch(0.88 0.04 264)" }}>
                  <CardContent className="p-5">
                    <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-4 items-center">
                      <div
                        className="p-4 rounded-xl"
                        style={{
                          background: "oklch(0.97 0.02 264)",
                          border: "1px solid oklch(0.9 0.04 264)",
                        }}
                      >
                        <p
                          className="font-body text-[10px] uppercase tracking-widest font-semibold mb-1"
                          style={{ color: "oklch(0.55 0.08 264)" }}
                        >
                          Informal / Vernacular
                        </p>
                        <p
                          className="font-body text-sm italic"
                          style={{ color: "oklch(0.45 0.07 264)" }}
                        >
                          "{ex.informal}"
                        </p>
                      </div>
                      <div className="flex justify-center">
                        <div
                          className="w-8 h-8 rounded-full flex items-center justify-center"
                          style={{ background: "oklch(0.28 0.14 264)" }}
                        >
                          <span className="text-white text-sm font-bold">
                            →
                          </span>
                        </div>
                      </div>
                      <div
                        className="p-4 rounded-xl"
                        style={{
                          background: "oklch(0.94 0.04 264)",
                          border: "1px solid oklch(0.85 0.06 264)",
                        }}
                      >
                        <p
                          className="font-body text-[10px] uppercase tracking-widest font-semibold mb-1"
                          style={{ color: "oklch(0.38 0.12 264)" }}
                        >
                          Formal Academic English
                        </p>
                        <p
                          className="font-body text-sm font-medium"
                          style={{ color: "oklch(0.25 0.1 264)" }}
                        >
                          "{ex.formal}"
                        </p>
                      </div>
                    </div>
                    <div className="mt-3">
                      <span
                        className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-body font-semibold"
                        style={{
                          background: "oklch(0.92 0.05 68)",
                          color: "oklch(0.4 0.12 60)",
                          border: "1px solid oklch(0.82 0.08 65)",
                        }}
                      >
                        {ex.operation}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </section>

        {/* Solution Architecture */}
        <section className="mb-8">
          <motion.h2
            className="font-display text-2xl font-bold mb-2"
            style={{ color: "oklch(0.25 0.1 264)" }}
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            Our Solution Architecture
          </motion.h2>
          <p
            className="font-body text-sm mb-6"
            style={{ color: "oklch(0.5 0.07 264)" }}
          >
            Three technical pillars working in concert to restore dignity
          </p>
          <motion.div
            className="grid grid-cols-1 md:grid-cols-3 gap-4"
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            {solutionPillars.map((pillar) => (
              <motion.div key={pillar.title} variants={itemVariants}>
                <Card
                  className="h-full"
                  style={{ border: "1px solid oklch(0.88 0.04 264)" }}
                >
                  <CardHeader className="pb-3">
                    <div
                      className="w-12 h-12 rounded-2xl flex items-center justify-center mb-3"
                      style={{ background: pillar.bg }}
                    >
                      <pillar.icon
                        className="h-6 w-6"
                        style={{ color: pillar.color }}
                      />
                    </div>
                    <CardTitle
                      className="font-display text-base font-bold"
                      style={{ color: "oklch(0.22 0.1 264)" }}
                    >
                      {pillar.title}
                    </CardTitle>
                    <p
                      className="font-body text-xs font-semibold uppercase tracking-widest"
                      style={{ color: pillar.color }}
                    >
                      {pillar.subtitle}
                    </p>
                  </CardHeader>
                  <CardContent>
                    <p
                      className="font-body text-sm leading-relaxed"
                      style={{ color: "oklch(0.45 0.07 264)" }}
                    >
                      {pillar.description}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </section>
      </div>
    </div>
  );
}
