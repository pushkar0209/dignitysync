import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "@tanstack/react-router";
import {
  AlertCircle,
  ArrowRight,
  BookMarked,
  BookOpen,
  GitBranch,
  Mic,
  TrendingDown,
} from "lucide-react";
import { motion } from "motion/react";
import type { Variants } from "motion/react";

const features = [
  {
    icon: Mic,
    title: "Silent Inquiry Mask",
    subtitle: "Preserving Academic Dignity",
    description:
      "Whisper your question in informal English, Telugu, Hindi, or mixed language. DignitySync re-registers it into high-level academic English — invisible to others, empowering to you.",
    color: "oklch(0.28 0.14 264)",
    accentColor: "oklch(0.45 0.12 264)",
    href: "/try",
  },
  {
    icon: GitBranch,
    title: "Syntactical Mapping Engine",
    subtitle: "Reducing Cognitive Load",
    description:
      "English lectures follow Subject-Verb-Object order. Telugu cognition follows Subject-Object-Verb. Our engine re-orders real-time transcripts to align with your native cognitive structure.",
    color: "oklch(0.55 0.15 185)",
    accentColor: "oklch(0.65 0.14 185)",
    href: "/try",
  },
  {
    icon: BookOpen,
    title: "Bilingual Glossary Injector",
    subtitle: "Real-Time Technical Support",
    description:
      "Every time a technical term appears, DignitySync provides instant definitions in both English and Telugu — with transliteration, domain context, and example sentences.",
    color: "oklch(0.65 0.18 60)",
    accentColor: "oklch(0.75 0.17 65)",
    href: "/try",
  },
];

const stats = [
  {
    value: "34.7%",
    label: "first-year dropout rate among regional-medium scholars",
    icon: TrendingDown,
    severity: "high",
  },
  {
    value: "61.6%",
    label: "cite linguistic barriers as their primary obstacle",
    icon: AlertCircle,
    severity: "medium",
  },
  {
    value: "72.4%",
    label: "struggle with technical vocabulary in English",
    icon: BookMarked,
    severity: "medium",
  },
];

const containerVariants: Variants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.15 },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] },
  },
};

export default function HomePage() {
  return (
    <div className="overflow-x-hidden">
      {/* Hero Section */}
      <section className="relative min-h-[85vh] flex items-center overflow-hidden">
        {/* Background image */}
        <div className="absolute inset-0">
          <img
            src="/assets/generated/dignitysync-hero.dim_1200x500.jpg"
            alt="DignitySync Hero"
            className="w-full h-full object-cover"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(135deg, oklch(0.18 0.12 264 / 0.92) 0%, oklch(0.22 0.14 264 / 0.85) 50%, oklch(0.28 0.12 280 / 0.75) 100%)",
            }}
          />
          {/* Decorative grid overlay */}
          <div
            className="absolute inset-0 opacity-[0.04]"
            style={{
              backgroundImage:
                "linear-gradient(oklch(0.9 0.01 264) 1px, transparent 1px), linear-gradient(90deg, oklch(0.9 0.01 264) 1px, transparent 1px)",
              backgroundSize: "60px 60px",
            }}
          />
        </div>

        {/* Hero Content */}
        <div className="relative container mx-auto px-4 lg:px-6 py-24">
          <motion.div
            className="max-w-3xl"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {/* Logo + badge */}
            <motion.div
              variants={itemVariants}
              className="flex items-center gap-3 mb-8"
            >
              <div className="w-14 h-14 rounded-xl overflow-hidden shadow-saffron">
                <img
                  src="/assets/generated/dignitysync-logo-transparent.dim_200x200.png"
                  alt="DignitySync"
                  className="w-full h-full object-contain"
                />
              </div>
              <div
                className="px-3 py-1.5 rounded-full text-xs font-body font-semibold tracking-widest uppercase"
                style={{
                  background: "oklch(0.82 0.16 68 / 0.2)",
                  color: "oklch(0.92 0.1 75)",
                  border: "1px solid oklch(0.82 0.16 68 / 0.35)",
                }}
              >
                Linguistic Dignity Engine
              </div>
            </motion.div>

            <motion.h1
              variants={itemVariants}
              className="font-display text-5xl md:text-6xl lg:text-7xl font-bold leading-[1.05] text-white mb-6"
            >
              Restoring the{" "}
              <span className="italic" style={{ color: "oklch(0.88 0.14 68)" }}>
                Dignity
              </span>
              <br />
              of Learning
            </motion.h1>

            <motion.p
              variants={itemVariants}
              className="font-body text-lg md:text-xl leading-relaxed mb-10 max-w-2xl"
              style={{ color: "oklch(0.82 0.04 264)" }}
            >
              A cognitive bridge for first-generation scholars navigating
              English-medium higher education — preserving your native identity
              while unlocking academic success.
            </motion.p>

            <motion.div
              variants={itemVariants}
              className="flex flex-wrap gap-4"
            >
              <Link to="/try">
                <Button
                  size="lg"
                  className="font-body font-semibold text-base px-8 py-6 shadow-saffron"
                  style={{
                    background: "oklch(0.82 0.16 68)",
                    color: "oklch(0.18 0.06 40)",
                  }}
                >
                  Try the Prototype
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
              <Link to="/impact">
                <Button
                  size="lg"
                  variant="outline"
                  className="font-body font-semibold text-base px-8 py-6"
                  style={{
                    borderColor: "oklch(0.65 0.08 264)",
                    color: "oklch(0.9 0.04 264)",
                    background: "transparent",
                  }}
                >
                  See the Research
                </Button>
              </Link>
            </motion.div>
          </motion.div>
        </div>

        {/* Bottom wave */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg
            viewBox="0 0 1440 60"
            className="w-full"
            style={{ fill: "oklch(0.985 0.005 80)" }}
            aria-hidden="true"
          >
            <path d="M0,40 C360,80 1080,0 1440,40 L1440,60 L0,60 Z" />
          </svg>
        </div>
      </section>

      {/* Impact Stats Banner */}
      <section
        className="py-10"
        style={{ background: "oklch(0.985 0.005 80)" }}
      >
        <div className="container mx-auto px-4 lg:px-6">
          <motion.div
            className="grid grid-cols-1 md:grid-cols-3 gap-4"
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
          >
            {stats.map((stat) => (
              <motion.div key={stat.label} variants={itemVariants}>
                <div
                  className="flex items-start gap-4 p-6 rounded-xl border"
                  style={{
                    background:
                      stat.severity === "high"
                        ? "oklch(0.95 0.04 264)"
                        : "oklch(0.97 0.02 68)",
                    borderColor:
                      stat.severity === "high"
                        ? "oklch(0.85 0.06 264)"
                        : "oklch(0.9 0.05 68)",
                  }}
                >
                  <stat.icon
                    className="h-6 w-6 flex-shrink-0 mt-0.5"
                    style={{
                      color:
                        stat.severity === "high"
                          ? "oklch(0.45 0.14 264)"
                          : "oklch(0.65 0.16 60)",
                    }}
                  />
                  <div>
                    <p
                      className="font-display text-3xl font-bold leading-none mb-1"
                      style={{
                        color:
                          stat.severity === "high"
                            ? "oklch(0.3 0.14 264)"
                            : "oklch(0.55 0.18 56)",
                      }}
                    >
                      {stat.value}
                    </p>
                    <p
                      className="font-body text-sm leading-snug"
                      style={{ color: "oklch(0.4 0.06 264)" }}
                    >
                      {stat.label}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Feature Cards */}
      <section className="py-20" style={{ background: "oklch(0.97 0.015 80)" }}>
        <div className="container mx-auto px-4 lg:px-6">
          <motion.div
            className="text-center mb-14"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <p
              className="font-body text-xs tracking-widest uppercase font-semibold mb-3"
              style={{ color: "oklch(0.65 0.14 264)" }}
            >
              Three Pillars of Dignity
            </p>
            <h2
              className="font-display text-4xl md:text-5xl font-bold"
              style={{ color: "oklch(0.22 0.1 264)" }}
            >
              How DignitySync Works
            </h2>
            <p
              className="font-body text-base mt-4 max-w-xl mx-auto"
              style={{ color: "oklch(0.45 0.07 264)" }}
            >
              Three integrated systems that bridge linguistic heritage and
              academic success
            </p>
          </motion.div>

          <motion.div
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
          >
            {features.map((feature) => (
              <motion.div
                key={feature.title}
                variants={itemVariants}
                whileHover={{ y: -6, transition: { duration: 0.25 } }}
              >
                <Card
                  className="h-full overflow-hidden group cursor-pointer transition-shadow duration-300 hover:shadow-card-hover"
                  style={{
                    background: "oklch(0.995 0.002 80)",
                    border: "1px solid oklch(0.9 0.03 264)",
                  }}
                >
                  <CardContent className="p-8">
                    {/* Icon */}
                    <div
                      className="w-14 h-14 rounded-2xl flex items-center justify-center mb-6"
                      style={{ background: `${feature.color}15` }}
                    >
                      <feature.icon
                        className="h-7 w-7"
                        style={{ color: feature.color }}
                      />
                    </div>

                    {/* Title */}
                    <h3
                      className="font-display text-xl font-bold mb-1"
                      style={{ color: "oklch(0.22 0.1 264)" }}
                    >
                      {feature.title}
                    </h3>
                    <p
                      className="font-body text-xs tracking-wide uppercase font-semibold mb-4"
                      style={{ color: feature.accentColor }}
                    >
                      {feature.subtitle}
                    </p>

                    {/* Description */}
                    <p
                      className="font-body text-sm leading-relaxed mb-6"
                      style={{ color: "oklch(0.45 0.06 264)" }}
                    >
                      {feature.description}
                    </p>

                    {/* CTA */}
                    <Link
                      to={feature.href}
                      className="inline-flex items-center gap-2 text-sm font-body font-semibold transition-colors group-hover:gap-3"
                      style={{ color: feature.color }}
                    >
                      Try it now
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </Link>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="py-24 relative overflow-hidden">
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(135deg, oklch(0.24 0.14 264) 0%, oklch(0.3 0.12 280) 100%)",
          }}
        />
        <div
          className="absolute inset-0 opacity-[0.05]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 2px 2px, oklch(0.9 0.01 264) 1px, transparent 0)",
            backgroundSize: "28px 28px",
          }}
        />
        <div className="relative container mx-auto px-4 lg:px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <p
              className="font-body text-sm tracking-widest uppercase font-semibold mb-4"
              style={{ color: "oklch(0.82 0.16 68)" }}
            >
              For Scholars Like Lakshmi
            </p>
            <h2 className="font-display text-4xl md:text-5xl font-bold text-white mb-6 max-w-2xl mx-auto leading-tight">
              No student should trade their identity for professional success
            </h2>
            <p
              className="font-body text-lg mb-10 max-w-xl mx-auto"
              style={{ color: "oklch(0.72 0.05 264)" }}
            >
              DignitySync ensures that linguistic heritage is a bridge — not a
              barrier — to academic achievement.
            </p>
            <Link to="/try">
              <Button
                size="lg"
                className="font-body font-semibold text-base px-10 py-6 shadow-saffron"
                style={{
                  background: "oklch(0.82 0.16 68)",
                  color: "oklch(0.18 0.06 40)",
                }}
              >
                Experience the Prototype
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
