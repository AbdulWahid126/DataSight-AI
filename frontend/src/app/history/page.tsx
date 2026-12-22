"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowSquareOut,
  ClockCounterClockwise,
  FileCsv,
  FolderOpen,
  SpinnerGap,
  Trash,
  UploadSimple,
} from "@phosphor-icons/react";
import { api, friendlyError } from "@/lib/api";
import type { HistoryItem } from "@/lib/types";
import { useToast } from "@/components/ToastProvider";
import { useAuth } from "@/components/AuthContext";
import { useDataset } from "@/components/DatasetContext";

export default function HistoryPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const { user, configured } = useAuth();
  const { activeDataset, clearActiveDataset } = useDataset();

  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    if (!user || !configured) {
      setLoading(false);
      return;
    }
    let mounted = true;
    api
      .getHistory()
      .then((res) => {
        if (mounted) setHistory(res.history || []);
      })
      .catch((err) => {
        if (mounted) showToast(friendlyError(err), "error");
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [user, configured, showToast]);

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      await api.deleteDataset(id);
      setHistory((prev) => prev.filter((item) => item.id !== id));
      if (activeDataset?.file_id === id) {
        clearActiveDataset();
      }
      showToast("Dataset deleted from cloud history.", "info");
    } catch (err) {
      showToast(friendlyError(err), "error");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-mono font-bold text-white tracking-tight flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center border border-primary/30">
            <ClockCounterClockwise size={24} className="text-primary" />
          </div>
          Analysis History
        </h1>
        <p className="text-slate-400 mt-2">
          All your uploaded datasets stored securely in Supabase — private to your account.
        </p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-24 text-slate-400 gap-2">
          <SpinnerGap size={24} className="animate-spin text-primary" />
          <span>Loading your datasets...</span>
        </div>
      ) : history.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 glass-card rounded-2xl border border-dark-border px-6 text-center">
          <div className="w-20 h-20 rounded-full bg-dark-bg/80 flex items-center justify-center mb-6 border border-dark-border shadow-inner">
            <FolderOpen size={40} className="text-slate-500" />
          </div>
          <h3 className="text-xl font-semibold text-white mb-2">No datasets analyzed yet</h3>
          <p className="text-slate-400 max-w-md mb-6">
            Upload a CSV dataset on the dashboard to save your analyses, chats, and charts here.
          </p>
          <Link
            href="/dashboard"
            className="bg-primary hover:bg-primary-hover text-white px-6 py-2.5 rounded-lg font-medium shadow-primary-glow flex items-center gap-2"
          >
            <UploadSimple size={18} /> Go to Dashboard
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {history.map((item) => (
            <div
              key={item.id}
              className="glass-card rounded-2xl border border-dark-border p-6 shadow-glass hover:shadow-primary/10 flex flex-col h-full"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 flex-shrink-0">
                  <FileCsv size={22} />
                </div>
                <div className="min-w-0">
                  <h3 className="font-semibold text-white truncate" title={item.name}>
                    {item.name}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {new Date(item.uploadDate).toLocaleString(undefined, {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-dark-bg/50 rounded-xl p-3 border border-dark-border">
                  <p className="text-xs text-slate-400 mb-1">Rows</p>
                  <p className="font-semibold text-white">
                    {item.rows ? item.rows.toLocaleString() : "-"}
                  </p>
                </div>
                <div className="bg-dark-bg/50 rounded-xl p-3 border border-dark-border">
                  <p className="text-xs text-slate-400 mb-1">Columns</p>
                  <p className="font-semibold text-white">
                    {item.cols ? item.cols.toLocaleString() : "-"}
                  </p>
                </div>
                <div className="bg-dark-bg/50 rounded-xl p-3 border border-dark-border">
                  <p className="text-xs text-slate-400 mb-1">Questions</p>
                  <p className="font-semibold text-white">{item.questions}</p>
                </div>
                <div className="bg-dark-bg/50 rounded-xl p-3 border border-dark-border">
                  <p className="text-xs text-slate-400 mb-1">Charts</p>
                  <p className="font-semibold text-white">{item.charts}</p>
                </div>
              </div>

              <div className="mt-auto flex items-center justify-between gap-2">
                <button
                  onClick={() => router.push(`/dashboard?dataset=${item.id}`)}
                  className="text-xs bg-primary/15 hover:bg-primary/25 text-primary border border-primary/30 px-3 py-1.5 rounded-lg flex items-center gap-1.5 font-medium"
                >
                  <ArrowSquareOut size={14} /> Open
                </button>
                <button
                  onClick={() => handleDelete(item.id)}
                  disabled={deletingId === item.id}
                  className="text-xs text-red-400 hover:text-red-300 hover:bg-red-400/10 px-3 py-1.5 rounded-lg flex items-center gap-1 border border-transparent hover:border-red-400/30 disabled:opacity-50"
                >
                  {deletingId === item.id ? (
                    <SpinnerGap size={14} className="animate-spin" />
                  ) : (
                    <Trash size={14} />
                  )}
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
