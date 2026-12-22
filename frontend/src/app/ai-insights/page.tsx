"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Article,
  ChartLineUp,
  ChatsTeardrop,
  ClipboardText,
  FileCsv,
  LightbulbFilament,
  Sparkle,
  WarningOctagon,
} from "@phosphor-icons/react";
import { api, friendlyError } from "@/lib/api";
import { useDataset } from "@/components/DatasetContext";
import { useToast } from "@/components/ToastProvider";

export default function AiInsightsPage() {
  const { activeDataset, setActiveDataset } = useDataset();
  const { showToast } = useToast();
  const [generating, setGenerating] = useState(false);

  const insights = activeDataset?.ai_insights;

  const handleGenerate = async () => {
    if (!activeDataset) {
      showToast("Please upload a dataset first.", "warning");
      return;
    }
    setGenerating(true);
    try {
      const res = await api.generateAiInsights(activeDataset.file_id);
      if (res.success) {
        setActiveDataset((prev) => (prev ? { ...prev, ai_insights: res.insights } : prev));
        showToast("AI Insights generated and saved!", "success");
      }
    } catch (err) {
      showToast(friendlyError(err), "error");
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-10 flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <h1 className="text-3xl sm:text-4xl font-mono font-bold tracking-tight mb-2 flex items-center gap-3 text-white">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg shadow-primary/30">
              <LightbulbFilament size={26} className="text-white brand-logo-icon" />
            </div>
            AI Insights
          </h1>
          <p className="text-slate-400 text-lg max-w-2xl">
            Get a deep, structured, Gemini-powered analysis saved permanently to your account.
          </p>
        </div>
      </div>

      {!activeDataset ? (
        <div className="flex flex-col items-center justify-center py-20 glass-card rounded-2xl border border-dark-border text-center px-6">
          <div className="w-20 h-20 rounded-full bg-dark-bg/80 flex items-center justify-center mb-6 border border-dark-border shadow-inner">
            <WarningOctagon size={40} className="text-orange-400" />
          </div>
          <h3 className="text-xl font-semibold text-white mb-2">No active dataset selected</h3>
          <p className="text-slate-400 max-w-md mb-6">
            Please upload a CSV dataset on the Dashboard (or open one from History) before
            generating insights.
          </p>
          <Link
            href="/dashboard"
            className="bg-primary hover:bg-primary-hover text-white px-6 py-2.5 rounded-lg font-medium shadow-primary-glow flex items-center gap-2"
          >
            <ArrowLeft size={18} /> Go to Dashboard
          </Link>
        </div>
      ) : (
        <>
          <div className="glass-card rounded-2xl p-6 border border-dark-border mb-8 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                <FileCsv size={26} />
              </div>
              <div>
                <h3 className="font-bold text-white text-lg">{activeDataset.filename}</h3>
                <p className="text-sm text-slate-400">
                  Active Dataset: {activeDataset.summary.total_rows.toLocaleString()} rows &bull;{" "}
                  {activeDataset.summary.total_columns.toLocaleString()} columns
                </p>
              </div>
            </div>
            <button
              onClick={handleGenerate}
              disabled={generating}
              className="bg-primary hover:bg-primary-hover text-white px-6 py-3 rounded-xl font-semibold shadow-primary-glow flex items-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <Sparkle size={18} className={generating ? "animate-spin" : "animate-pulse"} />
              {insights ? "Regenerate AI Insights" : "Generate AI Insights"}
            </button>
          </div>

          {generating && (
            <div className="flex flex-col items-center justify-center py-20 glass-card rounded-2xl border border-dark-border text-center">
              <div className="relative w-20 h-20 mb-6">
                <div className="absolute inset-0 rounded-full border-4 border-primary/20 animate-pulse" />
                <div className="absolute inset-0 rounded-full border-4 border-t-primary animate-spin" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <Sparkle size={26} className="text-primary animate-ping" />
                </div>
              </div>
              <h3 className="text-xl font-bold text-white mb-2 animate-pulse">
                Analyzing with Gemini AI
              </h3>
              <p className="text-slate-400 max-w-sm">
                Generating executive summary, recommendations, and risks. This may take a few
                seconds...
              </p>
            </div>
          )}

          {!generating && insights && (
            <div className="space-y-8 animate-fade-in">
              <section className="glass-card rounded-2xl border border-primary/30 p-6 md:p-8 relative overflow-hidden shadow-primary-glow">
                <div className="absolute top-0 left-0 w-2 h-full bg-gradient-to-b from-primary to-accent" />
                <h3 className="font-bold text-xl text-white flex items-center gap-2 mb-4">
                  <Article size={22} className="text-primary" /> Executive Summary
                </h3>
                <p className="text-slate-300 leading-relaxed text-base">
                  {insights.executive_summary}
                </p>
              </section>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <section className="glass-card rounded-2xl border border-dark-border p-6 shadow-glass">
                  <h3 className="font-bold text-lg text-white flex items-center gap-2 mb-4 border-b border-dark-border pb-3">
                    <ChartLineUp size={20} className="text-emerald-400" /> Key Findings
                  </h3>
                  <ul className="space-y-3 text-sm text-slate-300">
                    {insights.key_findings.length > 0 ? (
                      insights.key_findings.map((item, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <ChartLineUp
                            size={16}
                            className="text-emerald-400 mt-0.5 flex-shrink-0"
                          />
                          <span>{item}</span>
                        </li>
                      ))
                    ) : (
                      <li>No items to display.</li>
                    )}
                  </ul>
                </section>

                <section className="glass-card rounded-2xl border border-dark-border p-6 shadow-glass">
                  <h3 className="font-bold text-lg text-white flex items-center gap-2 mb-4 border-b border-dark-border pb-3">
                    <WarningOctagon size={20} className="text-orange-400" /> Potential Risks &
                    Outliers
                  </h3>
                  <ul className="space-y-3 text-sm text-slate-300">
                    {insights.potential_risks.length > 0 ? (
                      insights.potential_risks.map((item, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <WarningOctagon
                            size={16}
                            className="text-orange-400 mt-0.5 flex-shrink-0"
                          />
                          <span>{item}</span>
                        </li>
                      ))
                    ) : (
                      <li>No items to display.</li>
                    )}
                  </ul>
                </section>
              </div>

              <section className="glass-card rounded-2xl border border-dark-border p-6 md:p-8 shadow-glass">
                <h3 className="font-bold text-lg text-white flex items-center gap-2 mb-4 border-b border-dark-border pb-3">
                  <ClipboardText size={20} className="text-accent" /> Strategic Recommendations
                </h3>
                <ul className="space-y-4 text-sm text-slate-300">
                  {insights.recommendations.length > 0 ? (
                    insights.recommendations.map((item, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <LightbulbFilament
                          size={16}
                          className="text-accent mt-0.5 flex-shrink-0"
                        />
                        <span>{item}</span>
                      </li>
                    ))
                  ) : (
                    <li>No items to display.</li>
                  )}
                </ul>
              </section>

              <section className="glass-card rounded-2xl border border-dark-border p-6 md:p-8 shadow-glass">
                <h3 className="font-bold text-lg text-white flex items-center gap-2 mb-4 border-b border-dark-border pb-3">
                  <ChatsTeardrop size={20} className="text-purple-400" /> Plain-English
                  Explanation
                </h3>
                <p className="text-slate-300 leading-relaxed text-base">
                  {insights.plain_english_explanation}
                </p>
              </section>
            </div>
          )}
        </>
      )}
    </div>
  );
}
