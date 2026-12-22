"use client";

import React, { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  ChartBar,
  ChatTeardropDots,
  Check,
  CheckCircle,
  CloudArrowUp,
  Columns,
  Copy,
  Database,
  DownloadSimple,
  FileCsv,
  FolderOpen,
  Hash,
  Lightbulb,
  MagicWand,
  MathOperations,
  PaperPlaneRight,
  Robot,
  Rows,
  ShieldCheck,
  Sparkle,
  SpinnerGap,
  Table,
  TextAa,
  UploadSimple,
  User,
  WarningCircle,
  X,
} from "@phosphor-icons/react";
import { api, friendlyError } from "@/lib/api";
import { useDataset } from "@/components/DatasetContext";
import { useToast } from "@/components/ToastProvider";
import { useAuth } from "@/components/AuthContext";
import type { ChatMessage } from "@/lib/types";

type InspectorTab = "preview" | "stats" | "insights";

export function DashboardClient() {
  const searchParams = useSearchParams();
  const { user, configured } = useAuth();
  const { showToast } = useToast();
  const { activeDataset, setActiveDataset, loadDatasetById, clearActiveDataset } =
    useDataset();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [loadingSample, setLoadingSample] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [generatingChart, setGeneratingChart] = useState(false);
  const [sendingChat, setSendingChat] = useState(false);
  const [question, setQuestion] = useState("");
  const [activeTab, setActiveTab] = useState<InspectorTab>("preview");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const requestedId = searchParams.get("dataset");
  useEffect(() => {
    if (!requestedId || !user || !configured) return;
    if (activeDataset?.file_id === requestedId) return;
    void loadDatasetById(requestedId);
  }, [requestedId, user, configured, activeDataset?.file_id, loadDatasetById]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeDataset?.chat_messages?.length, sendingChat]);

  const requireAuthReady = (): boolean => {
    if (!configured) {
      showToast("Add Supabase keys in frontend/.env.local & backend/.env first.", "warning");
      return false;
    }
    if (!user) {
      showToast("Please sign in to upload and analyze datasets.", "warning");
      return false;
    }
    return true;
  };

  const runAnalysis = async (fileId: string) => {
    setAnalyzing(true);
    try {
      const res = await api.analyze(fileId);
      if (res.success) {
        setActiveDataset((prev) =>
          prev && prev.file_id === fileId
            ? {
                ...prev,
                analysis: res.analysis,
                suggested_questions: res.suggested_questions || [],
              }
            : prev
        );
        showToast("Analysis complete! Insights ready.", "success");
      }
    } catch (err) {
      showToast(friendlyError(err), "warning");
    } finally {
      setAnalyzing(false);
    }
  };

  const handleFile = async (file: File) => {
    if (!requireAuthReady()) return;
    if (!file.name.toLowerCase().endsWith(".csv")) {
      showToast("Please select a valid CSV file.", "error");
      return;
    }
    if (file.size > 25 * 1024 * 1024) {
      showToast("File exceeds the 25MB limit.", "error");
      return;
    }

    setUploading(true);
    try {
      const res = await api.uploadCsv(file);
      if (res.success) {
        setActiveTab("preview");
        setActiveDataset({
          file_id: res.file_id,
          filename: res.filename || file.name,
          created_at: new Date().toISOString(),
          summary: res.summary,
          preview: res.preview,
          analysis: null,
          suggested_questions: [],
          chart: null,
          chat_messages: [],
          ai_insights: null,
        });
        showToast("Dataset uploaded and saved to Supabase!", "success");
        void runAnalysis(res.file_id);
      }
    } catch (err) {
      showToast(friendlyError(err), "error");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleLoadSample = async () => {
    if (!requireAuthReady() || loadingSample || uploading) return;
    setLoadingSample(true);
    try {
      const res = await api.loadSample();
      if (res.success) {
        setActiveTab("preview");
        setActiveDataset({
          file_id: res.file_id,
          filename: res.filename || "sample_sales_data.csv",
          created_at: new Date().toISOString(),
          summary: res.summary,
          preview: res.preview,
          analysis: null,
          suggested_questions: [],
          chart: null,
          chat_messages: [],
          ai_insights: null,
        });
        showToast("Sample dataset loaded successfully!", "success");
        void runAnalysis(res.file_id);
      }
    } catch (err) {
      showToast(friendlyError(err), "error");
    } finally {
      setLoadingSample(false);
    }
  };

  const handleUploadNew = () => {
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
      fileInputRef.current.click();
    }
  };

  const handleGenerateChart = async () => {
    if (!activeDataset) {
      showToast("Please upload a dataset first.", "warning");
      return;
    }
    if (generatingChart) return;
    setGeneratingChart(true);
    try {
      const res = await api.generateChart(activeDataset.file_id);
      if (res.success) {
        setActiveDataset((prev) =>
          prev && prev.file_id === activeDataset.file_id
            ? {
                ...prev,
                chart: {
                  id: res.chart_id,
                  chart_type: res.chart_type,
                  chart_url: res.chart_url,
                  explanation: res.explanation,
                  created_at: res.created_at,
                },
              }
            : prev
        );
        showToast("Visualization generated and saved!", "success");
      }
    } catch (err) {
      showToast(friendlyError(err), "error");
    } finally {
      setGeneratingChart(false);
    }
  };

  const submitQuestion = async (rawQuestion: string) => {
    const trimmed = rawQuestion.trim();
    if (!trimmed) return;
    if (!activeDataset) {
      showToast("Please upload a dataset first.", "warning");
      return;
    }
    if (sendingChat) return;

    const userMsg: ChatMessage = {
      id: `local-u-${Date.now()}`,
      role: "user",
      content: trimmed,
      created_at: new Date().toISOString(),
    };

    const fileId = activeDataset.file_id;
    setQuestion("");
    setSendingChat(true);
    setActiveDataset((prev) =>
      prev && prev.file_id === fileId
        ? { ...prev, chat_messages: [...prev.chat_messages, userMsg] }
        : prev
    );

    try {
      const res = await api.ask(fileId, trimmed);
      const botMsg: ChatMessage = {
        id: `local-a-${Date.now()}`,
        role: "assistant",
        content: res.answer,
        confidence: res.confidence,
        confidence_label: res.confidence_label,
        created_at: new Date().toISOString(),
      };
      setActiveDataset((prev) =>
        prev && prev.file_id === fileId
          ? { ...prev, chat_messages: [...prev.chat_messages, botMsg] }
          : prev
      );
    } catch (err) {
      const botErr: ChatMessage = {
        id: `local-e-${Date.now()}`,
        role: "assistant",
        content: friendlyError(err),
        confidence: 0,
        created_at: new Date().toISOString(),
      };
      setActiveDataset((prev) =>
        prev && prev.file_id === fileId
          ? { ...prev, chat_messages: [...prev.chat_messages, botErr] }
          : prev
      );
    } finally {
      setSendingChat(false);
    }
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 1800);
    } catch {
      showToast("Could not copy message.", "warning");
    }
  };

  const summary = activeDataset?.summary;
  const preview = activeDataset?.preview || [];
  const previewCols = preview.length > 0 ? Object.keys(preview[0]) : [];
  const analysis = activeDataset?.analysis;
  const numericCount = analysis ? Object.keys(analysis.numeric_analysis).length : 0;
  const insightsCount = analysis ? analysis.insights.length : 0;
  const dq = analysis?.data_quality;
  const hasQualityIssues =
    dq &&
    (dq.high_missing.length > 0 ||
      dq.constant_columns.length > 0 ||
      dq.potential_ids.length > 0 ||
      dq.potential_targets.length > 0 ||
      dq.mixed_types.length > 0);

  return (
    <>
      {/* Hidden shared file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".csv"
        className="hidden"
        disabled={uploading}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void handleFile(file);
        }}
      />

      {/* Workspace Header */}
      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5 mb-1.5">
            <h1 className="text-3xl font-bold tracking-tight text-white font-mono">Workspace</h1>
            {activeDataset && (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-accent bg-accent/10 border border-accent/25 px-3 py-1 rounded-full">
                <FileCsv size={14} />
                <span className="max-w-[200px] truncate">{activeDataset.filename}</span>
                <button
                  onClick={clearActiveDataset}
                  className="text-slate-400 hover:text-red-400 ml-1"
                  title="Close dataset view"
                >
                  <X size={12} />
                </button>
              </span>
            )}
          </div>
          <p className="text-sm text-slate-400">
            {activeDataset
              ? `${activeDataset.summary.total_rows.toLocaleString()} rows · ${activeDataset.summary.total_columns.toLocaleString()} columns · saved privately in Supabase`
              : "Upload a CSV dataset or load the sample to start analyzing."}
          </p>
        </div>

        <div className="flex flex-shrink-0 gap-2.5">
          <button
            onClick={handleLoadSample}
            disabled={loadingSample || uploading}
            className="bg-dark-card border border-dark-border hover:border-primary px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-2 disabled:opacity-60"
          >
            {loadingSample ? (
              <SpinnerGap size={16} className="animate-spin text-primary" />
            ) : (
              <FileCsv size={16} className="text-primary" />
            )}
            {loadingSample ? "Loading..." : "Try Sample"}
          </button>
          <button
            onClick={handleUploadNew}
            disabled={uploading}
            className="bg-primary hover:bg-primary-hover text-white px-4 py-2 rounded-xl text-sm font-medium shadow-primary-glow flex items-center gap-2 disabled:opacity-60"
          >
            {uploading ? (
              <SpinnerGap size={16} className="animate-spin" />
            ) : (
              <UploadSimple size={16} />
            )}
            {uploading ? "Uploading..." : "Upload CSV"}
          </button>
        </div>
      </div>

      {/* Empty First-Run State (Clean Dropzone) */}
      {!activeDataset ? (
        <section
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={(e) => {
            e.preventDefault();
            setDragActive(false);
          }}
          onDrop={(e) => {
            e.preventDefault();
            setDragActive(false);
            if (e.dataTransfer.files.length > 0) {
              void handleFile(e.dataTransfer.files[0]);
            }
          }}
          className={`glass-card rounded-3xl p-12 md:p-16 border-2 border-dashed border-dark-border hover:border-primary text-center max-w-3xl mx-auto my-8 ${
            dragActive ? "drag-active" : ""
          }`}
        >
          <div className="w-20 h-20 rounded-2xl bg-primary/10 border border-primary/25 flex items-center justify-center mx-auto mb-6">
            <CloudArrowUp size={38} className="text-primary" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-2">Drop your CSV file here</h2>
          <p className="text-sm text-slate-400 max-w-md mx-auto mb-7 leading-relaxed">
            Up to 25 MB. DataSight AI profiles columns, detects trends and outliers, generates
            charts, and saves everything privately under your account.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              onClick={handleUploadNew}
              disabled={uploading}
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-primary hover:bg-primary-hover text-white font-semibold shadow-primary-glow flex items-center justify-center gap-2 disabled:opacity-60"
            >
              <FolderOpen size={18} /> Browse Files
            </button>
            <button
              onClick={handleLoadSample}
              disabled={loadingSample || uploading}
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-dark-bg hover:bg-dark-border border border-dark-border text-slate-200 font-medium flex items-center justify-center gap-2 disabled:opacity-60"
            >
              <FileCsv size={18} className="text-accent" />
              {loadingSample ? "Loading Sample..." : "Explore Sample Dataset"}
            </button>
          </div>
          {uploading && (
            <div className="mt-8 max-w-sm mx-auto">
              <div className="w-full bg-dark-bg rounded-full h-1.5 overflow-hidden">
                <div className="bg-gradient-to-r from-primary to-accent h-1.5 rounded-full progress-indeterminate" />
              </div>
              <p className="text-xs text-slate-400 mt-2">Uploading CSV to Supabase...</p>
            </div>
          )}
        </section>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Left Column (2/3 width) */}
          <div className="xl:col-span-2 flex flex-col gap-6">
            {analyzing && (
              <div className="rounded-xl bg-primary/10 border border-primary/25 px-4 py-3 flex items-center gap-3 text-sm text-slate-200">
                <SpinnerGap size={18} className="animate-spin text-primary flex-shrink-0" />
                <div className="flex-grow">
                  <p className="font-medium">Analyzing dataset patterns...</p>
                  <div className="w-full bg-dark-bg rounded-full h-1 overflow-hidden mt-1.5">
                    <div className="bg-gradient-to-r from-primary to-accent h-1 rounded-full progress-indeterminate" />
                  </div>
                </div>
              </div>
            )}

            {/* 6 Summary KPI Cards */}
            <section className="grid grid-cols-2 md:grid-cols-3 gap-3.5">
              <SummaryCard
                label="Total Rows"
                value={summary ? summary.total_rows.toLocaleString() : "0"}
                icon={<Rows size={16} className="text-primary" />}
                tint="bg-primary/10 border-primary/20"
              />
              <SummaryCard
                label="Total Columns"
                value={summary ? summary.total_columns.toLocaleString() : "0"}
                icon={<Columns size={16} className="text-accent" />}
                tint="bg-accent/10 border-accent/20"
              />
              <SummaryCard
                label="Missing Values"
                value={summary ? summary.missing_values.toLocaleString() : "0"}
                icon={<WarningCircle size={16} className="text-orange-400" />}
                tint="bg-orange-500/10 border-orange-500/20"
              />
              <SummaryCard
                label="Numeric"
                value={summary ? summary.numeric_columns.toLocaleString() : "0"}
                icon={<Hash size={16} className="text-emerald-400" />}
                tint="bg-emerald-500/10 border-emerald-500/20"
              />
              <SummaryCard
                label="Categorical"
                value={summary ? summary.categorical_columns.toLocaleString() : "0"}
                icon={<TextAa size={16} className="text-purple-400" />}
                tint="bg-purple-500/10 border-purple-500/20"
              />
              <SummaryCard
                label="Memory Size"
                value={summary ? `${summary.memory_usage_mb} MB` : "0 MB"}
                icon={<Database size={16} className="text-blue-400" />}
                tint="bg-blue-500/10 border-blue-500/20"
              />
            </section>

            {/* Tabbed Data Inspector */}
            <section className="glass-card rounded-2xl border border-dark-border overflow-hidden">
              <div className="px-4 py-3 border-b border-dark-border bg-dark-bg/50 flex flex-wrap items-center justify-between gap-3">
                <div
                role="tablist"
                aria-label="Dataset inspector views"
                className="inline-flex rounded-xl bg-dark-bg p-1 border border-dark-border"
              >
                  <TabButton
                    active={activeTab === "preview"}
                    onClick={() => setActiveTab("preview")}
                    icon={<Table size={15} />}
                    label="Preview"
                  />
                  <TabButton
                    active={activeTab === "stats"}
                    onClick={() => setActiveTab("stats")}
                    icon={<MathOperations size={15} />}
                    label={`Stats${numericCount ? ` (${numericCount})` : ""}`}
                  />
                  <TabButton
                    active={activeTab === "insights"}
                    onClick={() => setActiveTab("insights")}
                    icon={<Lightbulb size={15} />}
                    label={`Insights${insightsCount ? ` (${insightsCount})` : ""}`}
                  />
                </div>
                {activeTab === "preview" && (
                  <span className="text-[11px] text-slate-400 px-2 py-0.5 rounded-md bg-dark-card border border-dark-border">
                    Top 10 rows
                  </span>
                )}
              </div>

              {activeTab === "preview" && (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left text-slate-300">
                    <thead className="text-[11px] text-slate-400 uppercase tracking-wider bg-dark-bg/40 border-b border-dark-border">
                      <tr>
                        {previewCols.map((col) => (
                          <th key={col} className="px-5 py-3 font-semibold whitespace-nowrap">
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-dark-border/70">
                      {preview.map((row, idx) => (
                        <tr key={idx} className="hover:bg-dark-card/60">
                          {previewCols.map((col) => {
                            const val = row[col];
                            return (
                              <td
                                key={col}
                                className="px-5 py-3 truncate max-w-[160px] tabular-nums"
                              >
                                {val === null || val === undefined ? (
                                  <span className="text-slate-500 italic">null</span>
                                ) : (
                                  String(val)
                                )}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {activeTab === "stats" && (
                <div className="overflow-x-auto">
                  {analysis ? (
                    <table className="w-full text-sm text-left text-slate-300">
                      <thead className="text-[11px] text-slate-400 uppercase tracking-wider bg-dark-bg/40 border-b border-dark-border">
                        <tr>
                          <th className="px-5 py-3 font-semibold">Column</th>
                          <th className="px-5 py-3 font-semibold">Mean</th>
                          <th className="px-5 py-3 font-semibold">Median</th>
                          <th className="px-5 py-3 font-semibold">Min</th>
                          <th className="px-5 py-3 font-semibold">Max</th>
                          <th className="px-5 py-3 font-semibold">Outliers</th>
                          <th className="px-5 py-3 font-semibold">Missing</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-dark-border/70 tabular-nums">
                        {Object.keys(analysis.numeric_analysis).length > 0 ? (
                          Object.entries(analysis.numeric_analysis).map(([col, stats]) => (
                            <tr key={col} className="hover:bg-dark-card/60">
                              <td className="px-5 py-3 font-medium text-white">{col}</td>
                              <td className="px-5 py-3">{stats.mean}</td>
                              <td className="px-5 py-3">{stats.median}</td>
                              <td className="px-5 py-3">{stats.min}</td>
                              <td className="px-5 py-3">{stats.max}</td>
                              <td className="px-5 py-3">
                                {stats.outlier_count > 0 ? (
                                  <span className="text-amber-400 font-medium">
                                    {stats.outlier_count}
                                  </span>
                                ) : (
                                  <span className="text-slate-500">0</span>
                                )}
                              </td>
                              <td className="px-5 py-3">{stats.missing_count}</td>
                            </tr>
                          ))
                        ) : (
                          <tr>
                            <td colSpan={7} className="px-5 py-6 text-center text-slate-400">
                              No numeric columns found.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  ) : (
                    <div className="p-8 text-center text-sm text-slate-400">
                      Statistical analysis is loading...
                    </div>
                  )}
                </div>
              )}

              {activeTab === "insights" && (
                <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
                      <Lightbulb size={14} className="text-amber-400" /> Auto-Detected Insights
                    </h4>
                    {analysis?.insights?.length ? (
                      <ul className="space-y-2.5 text-sm text-slate-300">
                        {analysis.insights.map((item, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <CheckCircle
                              size={16}
                              className="text-primary mt-0.5 flex-shrink-0"
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-sm text-slate-400">No insights available yet.</p>
                    )}
                  </div>

                  <div className="md:border-l md:border-dark-border md:pl-5">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
                      <ShieldCheck size={14} className="text-emerald-400" /> Data Quality Report
                    </h4>
                    {analysis ? (
                      <div className="space-y-2.5 text-sm text-slate-300">
                        {dq?.high_missing.length ? (
                          <p>
                            <span className="text-orange-400 font-medium">
                              High Missing (&gt;50%):
                            </span>{" "}
                            {dq.high_missing.join(", ")}
                          </p>
                        ) : null}
                        {dq?.constant_columns.length ? (
                          <p>
                            <span className="text-slate-400 font-medium">Constant Columns:</span>{" "}
                            {dq.constant_columns.join(", ")}
                          </p>
                        ) : null}
                        {dq?.potential_ids.length ? (
                          <p>
                            <span className="text-accent font-medium">Potential IDs:</span>{" "}
                            {dq.potential_ids.join(", ")}
                          </p>
                        ) : null}
                        {dq?.potential_targets.length ? (
                          <p>
                            <span className="text-purple-400 font-medium">
                              Potential Targets:
                            </span>{" "}
                            {dq.potential_targets.join(", ")}
                          </p>
                        ) : null}
                        {dq?.mixed_types.length ? (
                          <p>
                            <span className="text-red-400 font-medium">Mixed Types:</span>{" "}
                            {dq.mixed_types.join(", ")}
                          </p>
                        ) : null}
                        {!hasQualityIssues && (
                          <p className="text-emerald-400 flex items-center gap-2">
                            <Check size={16} /> Clean dataset — no major quality issues found.
                          </p>
                        )}
                      </div>
                    ) : (
                      <p className="text-sm text-slate-400">Quality check pending...</p>
                    )}
                  </div>
                </div>
              )}
            </section>

            {/* Visualization Card */}
            <section className="glass-card rounded-2xl border border-dark-border p-5 md:p-6 shadow-glass relative overflow-hidden">
              <div className="flex flex-wrap justify-between items-center gap-3 mb-5 relative z-10">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-accent/10 border border-accent/20 flex items-center justify-center text-accent">
                    <ChartBar size={18} />
                  </div>
                  <h3 className="font-semibold text-base text-white">Visualization</h3>
                  {activeDataset.chart && (
                    <span className="text-[11px] font-medium px-2 py-0.5 bg-accent/15 text-accent rounded-md border border-accent/25">
                      {activeDataset.chart.chart_type}
                    </span>
                  )}
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={handleGenerateChart}
                    disabled={generatingChart}
                    className="bg-primary hover:bg-primary-hover text-white px-3.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 disabled:opacity-60"
                  >
                    {generatingChart ? (
                      <SpinnerGap size={14} className="animate-spin" />
                    ) : (
                      <MagicWand size={14} />
                    )}
                    {activeDataset.chart ? "Regenerate" : "Generate Chart"}
                  </button>
                  {activeDataset.chart?.chart_url && (
                    <a
                      href={activeDataset.chart.chart_url}
                      download="datasight-chart.png"
                      target="_blank"
                      rel="noreferrer"
                      className="bg-dark-bg hover:bg-dark-border border border-dark-border text-slate-300 px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5"
                    >
                      <DownloadSimple size={14} /> PNG
                    </a>
                  )}
                </div>
              </div>

              {generatingChart && (
                <div className="absolute inset-0 z-20 bg-dark-card/85 backdrop-blur-sm flex flex-col items-center justify-center rounded-2xl">
                  <SpinnerGap size={34} className="text-primary animate-spin mb-2.5" />
                  <p className="text-sm text-slate-300">Rendering chart to Supabase...</p>
                </div>
              )}

              <div className="w-full aspect-[16/8] bg-dark-bg/60 rounded-xl border border-dark-border flex items-center justify-center overflow-hidden">
                {activeDataset.chart?.chart_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={activeDataset.chart.chart_url}
                    alt={activeDataset.chart.chart_type}
                    className="w-full h-full object-contain bg-[#0f172a] animate-scale-in"
                  />
                ) : (
                  <div className="text-center px-6">
                    <ChartBar size={36} className="text-slate-600 mx-auto mb-2" />
                    <p className="text-sm text-slate-400">
                      Click <strong>Generate Chart</strong> to render an automatic visualization.
                    </p>
                  </div>
                )}
              </div>

              {activeDataset.chart && (
                <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm text-slate-300 bg-dark-bg/40 border border-dark-border rounded-xl px-4 py-3">
                  <p>{activeDataset.chart.explanation}</p>
                  {activeDataset.chart.created_at && (
                    <span className="text-[11px] text-slate-500 whitespace-nowrap">
                      {new Date(activeDataset.chart.created_at).toLocaleTimeString()}
                    </span>
                  )}
                </div>
              )}
            </section>
          </div>

          {/* Right Column: Sticky Hybrid AI Chat */}
          <div className="xl:col-span-1 flex flex-col">
            <section className="glass-card rounded-2xl border border-dark-border flex flex-col h-[calc(100vh-8rem)] min-h-[540px] max-h-[820px] shadow-glass overflow-hidden sticky top-20">
              <div className="px-4 py-3.5 border-b border-dark-border bg-dark-bg/60 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-primary/15 flex items-center justify-center border border-primary/30">
                    <Robot size={20} className="text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm text-white">DataSight AI</h3>
                    <p className="text-[11px] text-slate-400 flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" />
                      Hybrid Engine Ready
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex-grow p-4 overflow-y-auto flex flex-col gap-3.5">
                {activeDataset.chat_messages.length === 0 && !sendingChat && (
                  <div className="flex flex-col items-center justify-center my-auto py-8 text-center">
                    <div className="w-14 h-14 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center mb-3 empty-state-icon">
                      <ChatTeardropDots size={28} className="text-primary/80" />
                    </div>
                    <p className="text-slate-300 text-sm font-medium mb-1">
                      Ask about {activeDataset.filename}
                    </p>
                    <p className="text-slate-500 text-xs max-w-[210px]">
                      Try a suggested question below or type your own query.
                    </p>
                  </div>
                )}

                {activeDataset.chat_messages.map((msg, i) => {
                  const keyId = msg.id || `${i}`;
                  const isGemini = msg.confidence_label?.toLowerCase().includes("gemini");
                  return msg.role === "user" ? (
                    <div key={keyId} className="flex gap-2.5 flex-row-reverse">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-primary to-indigo-600 flex-shrink-0 flex items-center justify-center">
                        <User size={14} className="text-white" />
                      </div>
                      <div className="bg-primary/25 border border-primary/30 rounded-2xl rounded-tr-sm px-3.5 py-2.5 text-sm text-slate-100 max-w-[82%] leading-relaxed">
                        {msg.content}
                      </div>
                    </div>
                  ) : (
                    <div key={keyId} className="flex gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-dark-card flex-shrink-0 flex items-center justify-center border border-dark-border mt-0.5">
                        <Robot size={14} className="text-accent" />
                      </div>
                      <div className="bg-dark-bg/85 border border-dark-border rounded-2xl rounded-tl-sm px-3.5 py-3 text-sm text-slate-200 max-w-[84%] leading-relaxed markdown-body">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.content}</ReactMarkdown>
                        <div className="flex items-center justify-between gap-2 mt-2.5 pt-2 border-t border-dark-border/50 text-[10px]">
                          {msg.confidence && msg.confidence > 0 ? (
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-medium ${
                                isGemini
                                  ? "bg-accent/15 text-accent border border-accent/25"
                                  : "bg-emerald-500/15 text-emerald-400 border border-emerald-500/25"
                              }`}
                            >
                              {isGemini ? <Sparkle size={10} /> : <CheckCircle size={10} />}
                              {msg.confidence_label || "Rule Engine"}
                            </span>
                          ) : (
                            <span className="text-slate-500">System</span>
                          )}
                          <button
                            type="button"
                            onClick={() => void handleCopy(keyId, msg.content)}
                            className="text-slate-500 hover:text-slate-200 flex items-center gap-1"
                            title="Copy response"
                          >
                            {copiedId === keyId ? (
                              <>
                                <Check size={11} className="text-emerald-400" /> Copied
                              </>
                            ) : (
                              <>
                                <Copy size={11} /> Copy
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}

                {sendingChat && (
                  <div className="flex gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-dark-card flex-shrink-0 flex items-center justify-center border border-dark-border">
                      <Robot size={14} className="text-accent" />
                    </div>
                    <div className="bg-dark-bg/85 border border-dark-border rounded-2xl rounded-tl-sm px-3.5 py-3 flex items-center gap-2">
                      <span className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                        Thinking
                      </span>
                      <div className="flex items-center gap-1">
                        <div className="w-1.5 h-1.5 rounded-full bg-slate-400 typing-dot" />
                        <div className="w-1.5 h-1.5 rounded-full bg-slate-400 typing-dot" />
                        <div className="w-1.5 h-1.5 rounded-full bg-slate-400 typing-dot" />
                      </div>
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              {activeDataset.suggested_questions?.length > 0 && (
                <div className="px-4 pb-3 border-t border-dark-border/40 pt-2.5 bg-dark-bg/30">
                  <div className="flex flex-wrap gap-1.5">
                    {activeDataset.suggested_questions.map((q) => (
                      <button
                        key={q}
                        type="button"
                        disabled={sendingChat}
                        onClick={() => void submitQuestion(q)}
                        className="text-[11px] bg-dark-card hover:bg-dark-border border border-dark-border text-slate-300 hover:text-white px-2.5 py-1.5 rounded-full text-left truncate max-w-full disabled:opacity-50"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="p-3.5 border-t border-dark-border bg-dark-bg/50">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void submitQuestion(question);
                  }}
                  className="relative flex items-center"
                >
                  <input
                    type="text"
                    value={question}
                    disabled={sendingChat}
                    onChange={(e) => setQuestion(e.target.value)}
                    placeholder="Ask a question..."
                    className="w-full bg-dark-bg border border-dark-border focus:border-primary focus:ring-1 focus:ring-primary rounded-xl pl-3.5 pr-11 py-2.5 text-sm text-white placeholder-slate-500 outline-none disabled:opacity-60"
                  />
                  <button
                    type="submit"
                    disabled={sendingChat || !question.trim()}
                    aria-label="Send question"
                    className="absolute right-1.5 w-8 h-8 bg-primary hover:bg-primary-hover text-white rounded-lg flex items-center justify-center disabled:opacity-40"
                  >
                    <PaperPlaneRight size={15} />
                  </button>
                </form>
              </div>
            </section>
          </div>
        </div>
      )}
    </>
  );
}

function SummaryCard({
  label,
  value,
  icon,
  tint,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
  tint: string;
}) {
  return (
    <div className="glass-card glass-card-hover rounded-2xl p-4 flex items-center justify-between gap-3">
      <div className="min-w-0">
        <p className="text-[11px] font-mono uppercase tracking-wider text-slate-400 font-medium truncate mb-1">
          {label}
        </p>
        <h4 className="text-xl font-mono font-bold text-white tabular-nums">{value}</h4>
      </div>
      <div
        className={`w-10 h-10 rounded-xl border flex items-center justify-center flex-shrink-0 ${tint}`}
      >
        {icon}
      </div>
    </div>
  );
}

function TabButton({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      role="tab"
      aria-selected={active}
      type="button"
      onClick={onClick}
      className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium flex items-center gap-1.5 ${
        active
          ? "bg-primary text-white shadow-sm on-solid-white"
          : "text-slate-400 hover:text-white hover:bg-dark-card"
      }`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}
