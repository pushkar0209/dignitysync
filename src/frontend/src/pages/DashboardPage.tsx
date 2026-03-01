import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  BarChart3,
  BookOpen,
  GitBranch,
  Info,
  MessageSquare,
  TrendingUp,
} from "lucide-react";
import { motion } from "motion/react";
import { useUsageSummary } from "../hooks/useQueries";

function MetricCard({
  icon: Icon,
  title,
  value,
  subtitle,
  color,
  bg,
}: {
  icon: React.ElementType;
  title: string;
  value: string | number;
  subtitle: string;
  color: string;
  bg: string;
}) {
  return (
    <Card style={{ border: "1px solid oklch(0.88 0.04 264)" }}>
      <CardContent className="p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <p
              className="font-body text-xs font-semibold uppercase tracking-widest mb-2"
              style={{ color: "oklch(0.55 0.08 264)" }}
            >
              {title}
            </p>
            <p
              className="font-display text-4xl font-bold mb-1"
              style={{ color }}
            >
              {value}
            </p>
            <p
              className="font-body text-xs"
              style={{ color: "oklch(0.55 0.07 264)" }}
            >
              {subtitle}
            </p>
          </div>
          <div
            className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{ background: bg }}
          >
            <Icon className="h-5 w-5" style={{ color }} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function TopTermsBar({
  term,
  count,
  maxCount,
}: { term: string; count: number; maxCount: number }) {
  const pct = maxCount > 0 ? (count / maxCount) * 100 : 0;
  return (
    <div className="flex items-center gap-3">
      <span
        className="font-body text-xs font-medium w-32 truncate flex-shrink-0"
        style={{ color: "oklch(0.35 0.08 264)" }}
      >
        {term}
      </span>
      <div
        className="flex-1 h-5 rounded-full overflow-hidden"
        style={{ background: "oklch(0.92 0.03 264)" }}
      >
        <motion.div
          className="h-full rounded-full flex items-center justify-end pr-2"
          initial={{ width: 0 }}
          whileInView={{ width: `${pct}%` }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          style={{
            background:
              "linear-gradient(90deg, oklch(0.28 0.14 264), oklch(0.45 0.14 264))",
          }}
        >
          {pct > 15 && (
            <span className="font-body text-[9px] font-bold text-white">
              {count}
            </span>
          )}
        </motion.div>
      </div>
      <span
        className="font-body text-xs font-semibold w-8 text-right"
        style={{ color: "oklch(0.45 0.1 264)" }}
      >
        {count}
      </span>
    </div>
  );
}

function UsageDonut({
  silentInquiry,
  glossary,
  syntaxMap: _syntaxMap,
  total,
}: {
  silentInquiry: number;
  glossary: number;
  syntaxMap: number;
  total: number;
}) {
  if (total === 0) {
    return (
      <div
        className="flex items-center justify-center h-32 rounded-xl"
        style={{ background: "oklch(0.97 0.015 80)" }}
      >
        <p
          className="font-body text-sm"
          style={{ color: "oklch(0.55 0.07 264)" }}
        >
          No usage data yet
        </p>
      </div>
    );
  }

  const siPct = Math.round((silentInquiry / total) * 100);
  const glPct = Math.round((glossary / total) * 100);
  const smPct = 100 - siPct - glPct;

  const segments = [
    {
      label: "Silent Inquiry",
      pct: siPct,
      color: "oklch(0.28 0.14 264)",
      lightBg: "oklch(0.93 0.04 264)",
    },
    {
      label: "Glossary",
      pct: glPct,
      color: "oklch(0.65 0.18 60)",
      lightBg: "oklch(0.94 0.06 60 / 0.3)",
    },
    {
      label: "Syntax Map",
      pct: Math.max(smPct, 0),
      color: "oklch(0.55 0.15 185)",
      lightBg: "oklch(0.92 0.06 185 / 0.25)",
    },
  ];

  // Simple inline SVG donut chart
  const radius = 60;
  const cx = 80;
  const cy = 80;
  const circumference = 2 * Math.PI * radius;

  let cumulativePct = 0;
  const arcs = segments.map((seg) => {
    const offset = circumference * (1 - cumulativePct / 100);
    const dashLength = circumference * (seg.pct / 100);
    cumulativePct += seg.pct;
    return { ...seg, offset, dashLength };
  });

  return (
    <div className="flex flex-col sm:flex-row items-center gap-8">
      <svg width="160" height="160" viewBox="0 0 160 160" aria-hidden="true">
        <circle
          cx={cx}
          cy={cy}
          r={radius}
          fill="none"
          stroke="oklch(0.92 0.03 264)"
          strokeWidth="22"
        />
        {arcs.map((arc, arcIdx) => (
          <motion.circle
            key={arc.label}
            cx={cx}
            cy={cy}
            r={radius}
            fill="none"
            stroke={arc.color}
            strokeWidth="22"
            strokeDasharray={`${arc.dashLength} ${circumference - arc.dashLength}`}
            strokeDashoffset={arc.offset}
            strokeLinecap="butt"
            initial={{ strokeDasharray: `0 ${circumference}` }}
            whileInView={{
              strokeDasharray: `${arc.dashLength} ${circumference - arc.dashLength}`,
            }}
            viewport={{ once: true }}
            transition={{
              duration: 0.8,
              delay: arcIdx * 0.2,
              ease: [0.16, 1, 0.3, 1],
            }}
            style={{
              transform: "rotate(-90deg)",
              transformOrigin: "80px 80px",
            }}
          />
        ))}
        <text
          x={cx}
          y={cy - 6}
          textAnchor="middle"
          className="font-display font-bold"
          style={{
            fontSize: "20px",
            fill: "oklch(0.22 0.1 264)",
            fontFamily: "Palatino, serif",
          }}
        >
          {total}
        </text>
        <text
          x={cx}
          y={cy + 14}
          textAnchor="middle"
          style={{
            fontSize: "9px",
            fill: "oklch(0.55 0.07 264)",
            fontFamily: "Trebuchet MS, sans-serif",
            fontWeight: 600,
            letterSpacing: "0.06em",
            textTransform: "uppercase",
          }}
        >
          QUERIES
        </text>
      </svg>
      <div className="space-y-3 flex-1">
        {segments.map((seg, segIdx) => (
          <div key={seg.label} className="flex items-center gap-3">
            <div
              className="w-3 h-3 rounded-full flex-shrink-0"
              style={{ background: seg.color }}
            />
            <div className="flex-1">
              <div className="flex justify-between items-center mb-1">
                <span
                  className="font-body text-xs font-medium"
                  style={{ color: "oklch(0.35 0.08 264)" }}
                >
                  {seg.label}
                </span>
                <span
                  className="font-body text-xs font-bold"
                  style={{ color: seg.color }}
                >
                  {seg.pct}%
                </span>
              </div>
              <div
                className="h-1.5 rounded-full overflow-hidden"
                style={{ background: "oklch(0.92 0.03 264)" }}
              >
                <motion.div
                  className="h-full rounded-full"
                  initial={{ width: 0 }}
                  whileInView={{ width: `${seg.pct}%` }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: segIdx * 0.1 }}
                  style={{ background: seg.color }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { data: summary, isLoading } = useUsageSummary();

  const totalQueries = Number(summary?.totalQueries ?? 0);
  const silentInquiryCount = Number(summary?.silentInquiryCount ?? 0);
  const glossaryCount = Number(summary?.glossaryCount ?? 0);
  const syntaxMapCount = Number(summary?.syntaxMapCount ?? 0);

  const topTerms = (summary?.topTerms ?? [])
    .slice(0, 5)
    .map((t) => ({ term: t.term, count: Number(t.count) }));
  const maxTermCount = topTerms.reduce((m, t) => Math.max(m, t.count), 0);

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
              style={{ background: "oklch(0.93 0.04 264)" }}
            >
              <BarChart3
                className="h-5 w-5"
                style={{ color: "oklch(0.38 0.14 264)" }}
              />
            </div>
            <div>
              <p
                className="font-body text-xs tracking-widest uppercase font-semibold"
                style={{ color: "oklch(0.55 0.12 264)" }}
              >
                Analytics
              </p>
              <h1
                className="font-display text-3xl md:text-4xl font-bold"
                style={{ color: "oklch(0.22 0.1 264)" }}
              >
                Instructor Dashboard
              </h1>
            </div>
          </div>
          <p
            className="font-body text-base leading-relaxed max-w-2xl"
            style={{ color: "oklch(0.45 0.07 264)" }}
          >
            Understand which topics regional-medium students are engaging with
            most — and where instructional adjustments can have the greatest
            impact.
          </p>
        </motion.div>

        {/* Metric Cards */}
        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {["a", "b", "c", "d"].map((k) => (
              <Skeleton key={k} className="h-32 rounded-xl" />
            ))}
          </div>
        ) : (
          <motion.div
            className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <MetricCard
              icon={TrendingUp}
              title="Total Queries"
              value={totalQueries.toLocaleString()}
              subtitle="All feature interactions"
              color="oklch(0.28 0.14 264)"
              bg="oklch(0.92 0.04 264)"
            />
            <MetricCard
              icon={MessageSquare}
              title="Silent Inquiry"
              value={silentInquiryCount.toLocaleString()}
              subtitle="Register transformations"
              color="oklch(0.38 0.16 264)"
              bg="oklch(0.93 0.04 264)"
            />
            <MetricCard
              icon={BookOpen}
              title="Glossary Lookups"
              value={glossaryCount.toLocaleString()}
              subtitle="Bilingual definitions"
              color="oklch(0.55 0.18 60)"
              bg="oklch(0.94 0.06 60 / 0.3)"
            />
            <MetricCard
              icon={GitBranch}
              title="Syntax Maps"
              value={syntaxMapCount.toLocaleString()}
              subtitle="SOV reorderings"
              color="oklch(0.42 0.15 185)"
              bg="oklch(0.92 0.06 185 / 0.25)"
            />
          </motion.div>
        )}

        {/* Charts row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {/* Usage breakdown */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <Card style={{ border: "1px solid oklch(0.88 0.04 264)" }}>
              <CardHeader className="pb-3">
                <CardTitle
                  className="font-body text-sm font-semibold"
                  style={{ color: "oklch(0.28 0.1 264)" }}
                >
                  Feature Usage Breakdown
                </CardTitle>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <Skeleton className="h-40 w-full rounded-xl" />
                ) : (
                  <UsageDonut
                    silentInquiry={silentInquiryCount}
                    glossary={glossaryCount}
                    syntaxMap={syntaxMapCount}
                    total={totalQueries}
                  />
                )}
              </CardContent>
            </Card>
          </motion.div>

          {/* Top terms */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <Card style={{ border: "1px solid oklch(0.88 0.04 264)" }}>
              <CardHeader className="pb-3">
                <CardTitle
                  className="font-body text-sm font-semibold"
                  style={{ color: "oklch(0.28 0.1 264)" }}
                >
                  Top Queried Terms
                </CardTitle>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="space-y-3">
                    {["a", "b", "c", "d", "e"].map((k) => (
                      <Skeleton key={k} className="h-7 w-full rounded" />
                    ))}
                  </div>
                ) : topTerms.length > 0 ? (
                  <div className="space-y-3">
                    {topTerms.map((t) => (
                      <TopTermsBar
                        key={t.term}
                        term={t.term}
                        count={t.count}
                        maxCount={maxTermCount}
                      />
                    ))}
                  </div>
                ) : (
                  <div
                    className="flex items-center justify-center h-32 rounded-xl"
                    style={{ background: "oklch(0.97 0.015 80)" }}
                  >
                    <p
                      className="font-body text-sm"
                      style={{ color: "oklch(0.55 0.07 264)" }}
                    >
                      No terms queried yet
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Privacy notice */}
        <motion.div
          className="p-5 rounded-xl flex items-start gap-3"
          style={{
            background: "oklch(0.95 0.03 264)",
            border: "1px solid oklch(0.88 0.05 264)",
          }}
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4 }}
        >
          <Info
            className="h-5 w-5 flex-shrink-0 mt-0.5"
            style={{ color: "oklch(0.45 0.12 264)" }}
          />
          <p
            className="font-body text-sm leading-relaxed"
            style={{ color: "oklch(0.4 0.08 264)" }}
          >
            <strong className="font-semibold">
              Usage data is anonymized and used only to improve pedagogical
              resources.
            </strong>{" "}
            Individual student linguistic patterns are processed on-device and
            never transmitted to any server. Instructors can see aggregate topic
            engagement, not individual student data.
          </p>
        </motion.div>
      </div>
    </div>
  );
}
