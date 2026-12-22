"use client";

import React from "react";
import {
  Browser,
  ChartBar,
  ChartLine,
  ChartLineUp,
  ChatCircleText,
  Database,
  GitMerge,
  MagnifyingGlass,
  Sparkle,
  Stack,
  Table,
  TerminalWindow,
  UploadSimple,
} from "@phosphor-icons/react";

const STEPS = [
  {
    title: "1. Upload CSV (Private & Authenticated)",
    desc: "Sign in with Supabase Auth and upload any CSV up to 25 MB. Files are stored privately under your user ID in Supabase Storage.",
    Icon: UploadSimple,
    hover: "group-hover:border-primary group-hover:text-primary",
  },
  {
    title: "2. Analyze Dataset (FastAPI + Pandas)",
    desc: "Our FastAPI backend profiles rows, columns, missing values, date ranges, IQR outliers, correlations, and data quality issues.",
    Icon: MagnifyingGlass,
    hover: "group-hover:border-accent group-hover:text-accent",
  },
  {
    title: "3. Ask Questions (Hybrid Engine)",
    desc: "Statistical queries run accurately on Pandas; analytical and contextual questions route to Google Gemini via the official google-genai SDK.",
    Icon: ChatCircleText,
    hover: "group-hover:border-emerald-400 group-hover:text-emerald-400",
  },
  {
    title: "4. Generate Charts & AI Insights",
    desc: "Auto-selected Matplotlib visualizations and structured executive reports are saved permanently to your Supabase account.",
    Icon: ChartBar,
    hover: "group-hover:border-purple-400 group-hover:text-purple-400",
  },
];

const STACK = [
  { name: "Next.js 16", role: "Frontend UI", Icon: Browser },
  { name: "FastAPI", role: "Python API", Icon: TerminalWindow },
  { name: "Supabase", role: "Auth, DB & Storage", Icon: Database },
  { name: "Pandas & NumPy", role: "Data Engine", Icon: Table },
  { name: "Matplotlib", role: "Visualizations", Icon: ChartLine },
  { name: "Google Gemini", role: "AI Insights & Q&A", Icon: Sparkle },
];

export default function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto pb-12">
      <div className="mb-12 text-center">
        <div className="w-20 h-20 mx-auto rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-[0_0_30px_rgba(56,189,248,0.3)] mb-6">
          <ChartLineUp size={40} className="text-white brand-logo-icon" />
        </div>
        <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-400 tracking-tight mb-4">
          DataSight AI
        </h1>
        <p className="text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed">
          A multi-user data analysis platform built with Next.js, FastAPI, Supabase, and Google
          Gemini AI — private analysis, permanent cloud history, and zero hallucinations on stats.
        </p>
      </div>

      <section className="mb-12">
        <h2 className="text-2xl font-bold text-white mb-8 flex items-center gap-2">
          <GitMerge size={24} className="text-accent" /> Application Workflow
        </h2>
        <div className="relative">
          <div className="absolute left-8 top-8 bottom-8 w-0.5 bg-dark-border hidden md:block" />
          <div className="space-y-8">
            {STEPS.map(({ title, desc, Icon, hover }) => (
              <div
                key={title}
                className="relative flex flex-col md:flex-row gap-6 md:items-start group"
              >
                <div
                  className={`w-16 h-16 rounded-full bg-dark-bg border border-dark-border flex items-center justify-center shrink-0 z-10 text-slate-300 ${hover}`}
                >
                  <Icon size={26} />
                </div>
                <div className="glass-card rounded-2xl border border-dark-border p-6 shadow-glass flex-grow">
                  <h3 className="text-lg font-semibold text-white mb-2">{title}</h3>
                  <p className="text-slate-400 text-sm leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-bold text-white mb-8 flex items-center gap-2">
          <Stack size={24} className="text-emerald-400" /> Technologies Used
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {STACK.map(({ name, role, Icon }) => (
            <div
              key={name}
              className="bg-dark-bg/50 border border-dark-border rounded-xl p-5 flex flex-col items-center justify-center text-center hover:bg-dark-card transition-colors"
            >
              <Icon size={36} className="text-primary mb-3" />
              <h4 className="font-medium text-white mb-1">{name}</h4>
              <p className="text-[10px] text-slate-500 uppercase tracking-wider">{role}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
