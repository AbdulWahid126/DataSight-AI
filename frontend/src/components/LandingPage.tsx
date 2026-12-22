"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import {
  ArrowRight,
  ChartBar,
  ChartLineUp,
  CheckCircle,
  Cpu,
  Database,
  FileCsv,
  Key,
  LightbulbFilament,
  LockKey,
  Robot,
  ShieldCheck,
  Sparkle,
  Table,
  UploadSimple,
  UserCheck,
  WarningOctagon,
} from "@phosphor-icons/react";
import { useAuth } from "@/components/AuthContext";
import { AnimatedGridPattern } from "@/components/ui/AnimatedGrid";
import { BorderBeam } from "@/components/ui/BorderBeam";
import { SpotlightCard } from "@/components/ui/SpotlightCard";
import { ShimmerButton } from "@/components/ui/ShimmerButton";
import { AnimatedBeamDiagram } from "@/components/ui/AnimatedBeamDiagram";
import { Marquee } from "@/components/ui/Marquee";
import { NumberTicker } from "@/components/ui/NumberTicker";

type PreviewTab = "overview" | "chat" | "insights";

const STEPS = [
  {
    index: "01",
    title: "Upload CSV privately",
    desc: "Drop any CSV up to 25 MB or load the built-in sales dataset. Stored under your user ID in a private Supabase bucket.",
    Icon: UploadSimple,
  },
  {
    index: "02",
    title: "Profile & visualize",
    desc: "FastAPI and Pandas compute distributions, correlations, date spans, and IQR outliers — then render the best chart automatically.",
    Icon: ChartLineUp,
  },
  {
    index: "03",
    title: "Ask & save reports",
    desc: "Chat in plain English with exact math + Gemini context, generate executive reports, and revisit every run in History.",
    Icon: Sparkle,
  },
];

const MARQUEE_ITEMS = [
  "Next.js 16 App Router",
  "FastAPI Python 3.12",
  "Supabase Auth & RLS",
  "Private Storage Buckets",
  "Pandas 3 Analytics",
  "NumPy Statistics",
  "Matplotlib Auto-Charts",
  "Google Gemini AI",
  "IQR Outlier Detection",
  "Date Auto-Parsing",
];

const EASE = [0.22, 1, 0.36, 1] as const;

export function LandingPage() {
  const { user } = useAuth();
  const [previewTab, setPreviewTab] = useState<PreviewTab>("overview");
  const reduced = useReducedMotion();

  const heroFrameRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroFrameRef,
    offset: ["start end", "center center"],
  });
  const rotateX = useTransform(scrollYProgress, [0, 1], reduced ? [0, 0] : [12, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], reduced ? [1, 1] : [0.95, 1]);

  return (
    <div className="relative">
      {/* 21st.dev Animated Grid + Dual Aurora Spotlight */}
      <AnimatedGridPattern />

      {/* ================================================================= */}
      {/* HERO SECTION                                                      */}
      {/* ================================================================= */}
      <section className="pt-8 pb-14 md:pt-14 md:pb-20 max-w-6xl mx-auto">
        <div className="text-center max-w-4xl mx-auto">
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: EASE }}
            className="relative inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-card text-xs font-mono text-slate-300 mb-7 overflow-hidden"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" aria-hidden="true" />
            <span>v2.0 · Hybrid Pandas + Gemini Engine</span>
            <BorderBeam size={80} duration={6} colorFrom="#06b6d4" colorTo="#f59e0b" borderWidth={1} />
          </motion.div>

          <motion.h1
            initial={reduced ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.06, ease: EASE }}
            className="text-4xl sm:text-5xl md:text-6xl lg:text-[4.1rem] font-bold tracking-tight text-white leading-[1.06] mb-6"
          >
            CSV analytics with{" "}
            <span className="text-gradient font-mono">verified math</span>{" "}
            and AI clarity.
          </motion.h1>

          <motion.p
            initial={reduced ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.14, ease: EASE }}
            className="text-base sm:text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed mb-9"
          >
            Upload any dataset to inspect statistics, outliers, and auto-generated charts — then
            ask questions in plain English inside your own private Supabase workspace.
          </motion.p>

          <motion.div
            initial={reduced ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.22, ease: EASE }}
            className="flex flex-col sm:flex-row items-center justify-center gap-3.5 mb-10"
          >
            <ShimmerButton href={user ? "/dashboard" : "/signup"} className="w-full sm:w-auto">
              {user ? "Open Workspace" : "Start Analyzing Free"}
              <ArrowRight size={18} aria-hidden="true" />
            </ShimmerButton>

            {!user && (
              <Link
                href="/login"
                className="w-full sm:w-auto px-7 py-3 rounded-xl glass-card hover:border-primary/50 text-slate-200 font-semibold flex items-center justify-center gap-2 text-sm sm:text-base"
              >
                Sign In
              </Link>
            )}
          </motion.div>

          {/* Animated Number Ticker KPI Bar */}
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.3, ease: EASE }}
            className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-2xl mx-auto"
          >
            {[
              { label: "Max CSV Upload", value: 25, suffix: " MB", color: "text-white" },
              { label: "Auto Chart Types", value: 6, suffix: "", color: "text-accent" },
              { label: "Math Hallucinations", value: 0, suffix: "%", color: "text-emerald-400" },
              { label: "User Data Isolation", value: 100, suffix: "%", color: "text-amber-400" },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-xl bg-dark-card/60 border border-dark-border px-3 py-3 text-center backdrop-blur-md"
              >
                <p className={`text-xl font-mono font-bold ${stat.color}`}>
                  <NumberTicker value={stat.value} suffix={stat.suffix} />
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">{stat.label}</p>
              </div>
            ))}
          </motion.div>
        </div>

        {/* 3D Scroll-Tilt Interactive Preview Window with Border Beam */}
        <div ref={heroFrameRef} className="mt-12 md:mt-16 [perspective:1400px]">
          <motion.div
            style={{ rotateX, scale }}
            className="relative rounded-2xl glass-card bento-shine shadow-2xl overflow-hidden origin-center"
          >
            <BorderBeam size={320} duration={11} colorFrom="#3b82f6" colorTo="#06b6d4" borderWidth={1.5} />

            {/* Top Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-dark-border bg-dark-bg/75">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500/80" aria-hidden="true" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" aria-hidden="true" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/80" aria-hidden="true" />
                <span className="ml-2.5 text-xs font-mono text-slate-400 flex items-center gap-1.5">
                  <FileCsv size={14} className="text-accent" aria-hidden="true" />
                  sample_sales_data.csv
                </span>
              </div>

              <div
                role="tablist"
                aria-label="Preview workspace views"
                className="inline-flex items-center gap-1 rounded-lg bg-dark-card p-1 border border-dark-border"
              >
                {[
                  { id: "overview" as const, label: "Overview" },
                  { id: "chat" as const, label: "Hybrid Chat" },
                  { id: "insights" as const, label: "AI Insights" },
                ].map((t) => (
                  <button
                    key={t.id}
                    role="tab"
                    type="button"
                    aria-selected={previewTab === t.id}
                    onClick={() => setPreviewTab(t.id)}
                    className={`relative px-3 py-1 rounded-md text-[11px] font-mono font-medium transition-colors ${
                      previewTab === t.id
                        ? "bg-primary text-white on-solid-white"
                        : "text-slate-400 hover:text-white"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Preview Body */}
            <div className="p-5 md:p-7 min-h-[290px]">
              {previewTab === "overview" && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 animate-fade-in">
                  <div className="lg:col-span-2 space-y-4">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {[
                        { label: "ROWS", val: "20", tone: "text-white" },
                        { label: "SALES SUM", val: "$262.4K", tone: "text-primary" },
                        { label: "AVG PROFIT", val: "$2,624", tone: "text-emerald-400" },
                        { label: "OUTLIERS", val: "2", tone: "text-amber-400" },
                      ].map((k) => (
                        <div
                          key={k.label}
                          className="rounded-xl bg-dark-bg/70 border border-dark-border p-3.5"
                        >
                          <p className="text-[10px] font-mono uppercase tracking-wider text-slate-400 mb-1">
                            {k.label}
                          </p>
                          <p className={`text-lg font-mono font-bold tabular-nums ${k.tone}`}>
                            {k.val}
                          </p>
                        </div>
                      ))}
                    </div>

                    <div className="rounded-xl bg-dark-bg/70 border border-dark-border p-4">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-semibold text-white">
                          Sales Over Time (Auto-Detected Date Column)
                        </span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-accent/15 text-accent border border-accent/25">
                          LINE CHART
                        </span>
                      </div>
                      <svg
                        viewBox="0 0 600 135"
                        className="w-full h-36"
                        role="img"
                        aria-label="Sample sales trend line chart"
                      >
                        <defs>
                          <linearGradient id="heroTrendFill" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.4" />
                            <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.02" />
                          </linearGradient>
                        </defs>
                        {[25, 65, 105].map((y) => (
                          <line
                            key={y}
                            x1="0"
                            y1={y}
                            x2="600"
                            y2={y}
                            stroke="currentColor"
                            className="text-slate-600/30"
                            strokeDasharray="4 4"
                          />
                        ))}
                        <path
                          d="M0,100 L75,80 L150,90 L225,52 L300,66 L375,32 L450,48 L525,20 L600,34 L600,135 L0,135 Z"
                          fill="url(#heroTrendFill)"
                        />
                        <motion.polyline
                          initial={reduced ? false : { pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          transition={{ duration: 1.4, ease: EASE }}
                          points="0,100 75,80 150,90 225,52 300,66 375,32 450,48 525,20 600,34"
                          fill="none"
                          stroke="#3b82f6"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        {[
                          [75, 80, "#06b6d4"],
                          [225, 52, "#06b6d4"],
                          [375, 32, "#f59e0b"],
                          [525, 20, "#10b981"],
                        ].map(([cx, cy, fill], i) => (
                          <circle
                            key={i}
                            cx={cx as number}
                            cy={cy as number}
                            r="4.5"
                            fill={fill as string}
                          />
                        ))}
                      </svg>
                    </div>
                  </div>

                  <div className="rounded-xl bg-dark-bg/70 border border-dark-border p-4 flex flex-col justify-between">
                    <div>
                      <p className="text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-3">
                        Schema Health
                      </p>
                      <div className="space-y-3 text-xs">
                        {[
                          { col: "Sales", pct: 100, type: "float64", bar: "bg-primary" },
                          { col: "Profit", pct: 100, type: "float64", bar: "bg-emerald-400" },
                          { col: "Date", pct: 100, type: "datetime64", bar: "bg-accent" },
                          { col: "Category", pct: 100, type: "string (3)", bar: "bg-amber-400" },
                        ].map((row) => (
                          <div key={row.col}>
                            <div className="flex items-center justify-between mb-1 font-mono">
                              <span className="text-white">{row.col}</span>
                              <span className="text-[10px] text-slate-400">{row.type}</span>
                            </div>
                            <div className="h-1.5 rounded-full bg-dark-card overflow-hidden">
                              <motion.div
                                initial={reduced ? false : { width: 0 }}
                                animate={{ width: `${row.pct}%` }}
                                transition={{ duration: 0.9, ease: EASE }}
                                className={`h-full rounded-full ${row.bar}`}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="mt-5 pt-3 border-t border-dark-border flex items-center justify-between text-[11px] font-mono">
                      <span className="text-slate-400">Missing Values</span>
                      <span className="text-emerald-400 font-semibold">0 (100% complete)</span>
                    </div>
                  </div>
                </div>
              )}

              {previewTab === "chat" && (
                <div className="max-w-2xl mx-auto space-y-3.5 py-2 animate-fade-in">
                  <div className="flex justify-end">
                    <div className="bg-primary/20 border border-primary/35 rounded-2xl rounded-tr-sm px-4 py-2.5 text-sm text-white max-w-[82%]">
                      What is the average Sales?
                    </div>
                  </div>
                  <div className="flex justify-start gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 flex-shrink-0">
                      <Cpu size={16} aria-hidden="true" />
                    </div>
                    <div className="bg-dark-bg/85 border border-dark-border rounded-2xl rounded-tl-sm px-4 py-3 text-sm text-slate-200 max-w-[85%]">
                      <p>
                        The average Sales is{" "}
                        <span className="font-mono font-semibold text-white">13,123.00</span>.
                      </p>
                      <span className="mt-2 inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/25">
                        <CheckCircle size={10} aria-hidden="true" /> Rule-based Engine · 95% match
                      </span>
                    </div>
                  </div>
                  <div className="flex justify-end">
                    <div className="bg-primary/20 border border-primary/35 rounded-2xl rounded-tr-sm px-4 py-2.5 text-sm text-white max-w-[82%]">
                      Give strategic recommendations for low-profit items.
                    </div>
                  </div>
                  <div className="flex justify-start gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-accent/15 border border-accent/30 flex items-center justify-center text-accent flex-shrink-0">
                      <Sparkle size={16} aria-hidden="true" />
                    </div>
                    <div className="bg-dark-bg/85 border border-dark-border rounded-2xl rounded-tl-sm px-4 py-3 text-sm text-slate-200 max-w-[85%]">
                      <p>
                        Office Supplies orders show high unit volume but thin profit totals. Consider
                        bundle pricing alongside top-margin Electronics SKUs to lift average order
                        profit.
                      </p>
                      <span className="mt-2 inline-flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded-full bg-accent/15 text-accent border border-accent/25">
                        <Sparkle size={10} aria-hidden="true" /> Gemini AI · Explained
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {previewTab === "insights" && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 animate-fade-in">
                  <div className="rounded-xl bg-dark-bg/70 border border-emerald-500/25 p-4">
                    <p className="text-xs font-mono uppercase tracking-wider text-emerald-400 mb-2 flex items-center gap-1.5">
                      <ChartLineUp size={14} aria-hidden="true" /> Key Findings
                    </p>
                    <p className="text-sm text-slate-300 leading-relaxed">
                      Strong positive correlation between Sales and Profit across all 20 orders, with
                      Electronics leading total revenue.
                    </p>
                  </div>
                  <div className="rounded-xl bg-dark-bg/70 border border-amber-500/25 p-4">
                    <p className="text-xs font-mono uppercase tracking-wider text-amber-400 mb-2 flex items-center gap-1.5">
                      <WarningOctagon size={14} aria-hidden="true" /> Risks &amp; Outliers
                    </p>
                    <p className="text-sm text-slate-300 leading-relaxed">
                      IQR screening flagged high-value orders and extreme quantity variance between
                      bulk stationery and hardware.
                    </p>
                  </div>
                  <div className="rounded-xl bg-dark-bg/70 border border-accent/25 p-4">
                    <p className="text-xs font-mono uppercase tracking-wider text-accent mb-2 flex items-center gap-1.5">
                      <LightbulbFilament size={14} aria-hidden="true" /> Action Plan
                    </p>
                    <p className="text-sm text-slate-300 leading-relaxed">
                      Focus inventory expansion on top-rated categories while reviewing shipping costs
                      on low-margin items.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>

        {/* 21st.dev Infinite Marquee Strip */}
        <Marquee items={MARQUEE_ITEMS} className="mt-10" />
      </section>

      {/* ================================================================= */}
      {/* 21st.dev ANIMATED BEAM ARCHITECTURE                               */}
      {/* ================================================================= */}
      <motion.section
        initial={reduced ? false : { opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.55, ease: EASE }}
        className="py-12 md:py-16 max-w-6xl mx-auto"
      >
        <div className="text-center max-w-2xl mx-auto mb-8">
          <p className="text-xs font-mono uppercase tracking-widest text-amber-400 mb-2">
            Live Architecture
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight mb-3">
            Python calculates.{" "}
            <span className="font-mono text-accent">Gemini explains.</span>
          </h2>
          <p className="text-sm sm:text-base text-slate-400">
            Every CSV flows through verified statistical code first — then Gemini narrates the
            insights and Supabase locks everything behind your account.
          </p>
        </div>

        <AnimatedBeamDiagram />
      </motion.section>

      {/* ================================================================= */}
      {/* 21st.dev SPOTLIGHT BENTO GRID                                     */}
      {/* ================================================================= */}
      <section className="py-14 md:py-20 max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div className="max-w-xl">
            <p className="text-xs font-mono uppercase tracking-widest text-accent mb-2">
              Capabilities
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
              Built like a modern analytics console
            </h2>
          </div>
          <p className="text-sm text-slate-400 max-w-sm">
            Move your cursor across any tile. Every feature runs on real FastAPI + Supabase
            infrastructure.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <SpotlightCard
            spotlightColor="rgba(59, 130, 246, 0.2)"
            className="md:col-span-2 rounded-2xl p-6"
          >
            <div className="flex flex-col justify-between h-full">
              <div>
                <div className="w-10 h-10 rounded-xl bg-primary/15 border border-primary/30 text-primary flex items-center justify-center mb-4">
                  <Table size={20} aria-hidden="true" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-1.5">
                  Automatic Schema &amp; Outlier Profiling
                </h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  Mean, median, std dev, variance, IQR outliers, duplicate checks, correlation
                  matrix, and automatic date-column parsing the instant you upload.
                </p>
              </div>
              <div className="mt-5 grid grid-cols-3 gap-2 font-mono text-[11px]">
                <div className="rounded-lg bg-dark-bg/70 border border-dark-border px-3 py-2 text-slate-300">
                  <span className="text-primary block font-semibold">IQR</span>
                  Outliers
                </div>
                <div className="rounded-lg bg-dark-bg/70 border border-dark-border px-3 py-2 text-slate-300">
                  <span className="text-accent block font-semibold">UTF-8</span>
                  Latin-1 safe
                </div>
                <div className="rounded-lg bg-dark-bg/70 border border-dark-border px-3 py-2 text-slate-300">
                  <span className="text-amber-400 block font-semibold">25 MB</span>
                  Max CSV
                </div>
              </div>
            </div>
          </SpotlightCard>

          <SpotlightCard
            spotlightColor="rgba(16, 185, 129, 0.18)"
            className="md:col-span-1 rounded-2xl p-6"
          >
            <div className="flex flex-col justify-between h-full">
              <div>
                <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mb-4">
                  <ChartBar size={20} aria-hidden="true" />
                </div>
                <h3 className="text-base font-semibold text-white mb-1.5">Auto Charts</h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  Picks Line, Bar, H-Bar, Pie, Scatter, or Histogram automatically with PNG export.
                </p>
              </div>
              <div className="mt-5 flex items-end gap-1.5 h-12" aria-hidden="true">
                {[35, 62, 48, 86, 68, 100, 74].map((h, i) => (
                  <motion.div
                    key={i}
                    initial={reduced ? false : { height: 0 }}
                    whileInView={{ height: `${h}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, delay: i * 0.05, ease: EASE }}
                    className={`flex-1 rounded-t ${
                      i === 5 ? "bg-amber-400" : i % 2 === 0 ? "bg-primary/80" : "bg-accent/80"
                    }`}
                  />
                ))}
              </div>
            </div>
          </SpotlightCard>

          <SpotlightCard
            spotlightColor="rgba(6, 182, 212, 0.2)"
            className="md:col-span-1 rounded-2xl p-6"
          >
            <div className="flex flex-col justify-between h-full">
              <div>
                <div className="w-10 h-10 rounded-xl bg-accent/15 border border-accent/30 text-accent flex items-center justify-center mb-4">
                  <Robot size={20} aria-hidden="true" />
                </div>
                <h3 className="text-base font-semibold text-white mb-1.5">Hybrid AI Chat</h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  Exact Pandas answers for math; Gemini narratives for strategy and trends.
                </p>
              </div>
              <div className="mt-5 flex flex-wrap gap-1.5 font-mono text-[10px]">
                <span className="px-2 py-1 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/25">
                  Rule Engine
                </span>
                <span className="px-2 py-1 rounded-full bg-accent/15 text-accent border border-accent/25">
                  Gemini AI
                </span>
              </div>
            </div>
          </SpotlightCard>

          <SpotlightCard
            spotlightColor="rgba(245, 158, 11, 0.18)"
            className="md:col-span-1 rounded-2xl p-6"
          >
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-400 flex items-center justify-center mb-4">
              <LightbulbFilament size={20} aria-hidden="true" />
            </div>
            <h3 className="text-base font-semibold text-white mb-1.5">AI Insights</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              One-click structured executive summary, risks, findings, and recommendations saved
              to Postgres.
            </p>
          </SpotlightCard>

          <SpotlightCard
            spotlightColor="rgba(168, 85, 247, 0.2)"
            className="md:col-span-2 rounded-2xl p-6"
          >
            <div className="flex flex-col justify-between h-full">
              <div>
                <div className="w-10 h-10 rounded-xl bg-purple-500/15 border border-purple-500/30 text-purple-400 flex items-center justify-center mb-4">
                  <LockKey size={20} aria-hidden="true" />
                </div>
                <h3 className="text-lg font-semibold text-white mb-1.5">
                  Strict Per-User Cloud Isolation
                </h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  Every CSV, chart PNG, chat message, and insight is scoped to your Supabase Auth
                  ID with Row Level Security and private signed URLs.
                </p>
              </div>
              <div className="mt-5 flex flex-wrap items-center gap-2 font-mono text-[11px] text-slate-300">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-dark-bg/70 border border-dark-border">
                  <UserCheck size={13} className="text-emerald-400" aria-hidden="true" /> Auth User
                </span>
                <span className="text-slate-500" aria-hidden="true">→</span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-dark-bg/70 border border-dark-border">
                  <Key size={13} className="text-primary" aria-hidden="true" /> Bearer JWT
                </span>
                <span className="text-slate-500" aria-hidden="true">→</span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-dark-bg/70 border border-dark-border">
                  <ShieldCheck size={13} className="text-purple-400" aria-hidden="true" /> RLS +
                  Private Bucket
                </span>
              </div>
            </div>
          </SpotlightCard>

          <SpotlightCard
            spotlightColor="rgba(59, 130, 246, 0.18)"
            className="md:col-span-1 rounded-2xl p-6"
          >
            <div className="flex flex-col justify-between h-full">
              <div>
                <div className="w-10 h-10 rounded-xl bg-blue-500/15 border border-blue-500/30 text-blue-400 flex items-center justify-center mb-4">
                  <FileCsv size={20} aria-hidden="true" />
                </div>
                <h3 className="text-base font-semibold text-white mb-1.5">Try in 1 Click</h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  No CSV handy? Load the bundled sales dataset right inside your dashboard.
                </p>
              </div>
              <Link
                href={user ? "/dashboard" : "/signup"}
                className="mt-4 inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-accent hover:underline"
              >
                {user ? "Open Dashboard" : "Get started"}
                <ArrowRight size={13} aria-hidden="true" />
              </Link>
            </div>
          </SpotlightCard>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 3-STEP WORKFLOW                                                   */}
      {/* ================================================================= */}
      <section className="py-14 md:py-20 max-w-6xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs font-mono uppercase tracking-widest text-accent mb-2">
            Workflow
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
            Three steps from raw file to report
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {STEPS.map(({ index, title, desc, Icon }, i) => (
            <motion.div
              key={index}
              initial={reduced ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.45, delay: i * 0.08, ease: EASE }}
            >
              <SpotlightCard className="rounded-2xl p-6 h-full">
                <div className="flex items-center justify-between mb-5">
                  <div className="w-11 h-11 rounded-xl bg-primary/15 border border-primary/25 text-primary flex items-center justify-center">
                    <Icon size={22} aria-hidden="true" />
                  </div>
                  <span className="font-mono text-2xl font-bold text-slate-600 tabular-nums">
                    {index}
                  </span>
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">{title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{desc}</p>
              </SpotlightCard>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ================================================================= */}
      {/* BOTTOM CTA WITH BORDER BEAM                                       */}
      {/* ================================================================= */}
      <section className="pb-14 md:pb-20 max-w-5xl mx-auto">
        <div className="relative rounded-3xl border border-primary/35 glass-card bento-shine p-8 md:p-14 text-center shadow-primary-glow overflow-hidden">
          <BorderBeam size={280} duration={9} colorFrom="#06b6d4" colorTo="#f59e0b" borderWidth={1.5} />
          <div className="relative z-10 max-w-xl mx-auto">
            <div className="w-12 h-12 rounded-2xl bg-primary/15 border border-primary/30 text-accent flex items-center justify-center mx-auto mb-5">
              <Database size={24} aria-hidden="true" />
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight mb-3">
              Ready to analyze your first CSV?
            </h2>
            <p className="text-sm sm:text-base text-slate-400 mb-7">
              Create your private workspace in seconds and test it right away with the included
              sales dataset.
            </p>
            <ShimmerButton href={user ? "/dashboard" : "/signup"}>
              {user ? "Open Dashboard" : "Create Free Account"}
              <ArrowRight size={18} aria-hidden="true" />
            </ShimmerButton>
          </div>
        </div>
      </section>
    </div>
  );
}
