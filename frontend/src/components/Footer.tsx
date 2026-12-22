"use client";

import React from "react";
import { Clock, Columns, Database, GithubLogo, Rows } from "@phosphor-icons/react";
import { useDataset } from "@/components/DatasetContext";
import { useAuth } from "@/components/AuthContext";

export function Footer() {
  const { activeDataset } = useDataset();
  const { user } = useAuth();

  return (
    <footer className="border-t border-dark-border bg-dark-bg/80 py-4 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
        {user && (
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span className="flex items-center gap-1.5 bg-dark-card/60 border border-dark-border px-3 py-1.5 rounded-full">
              <Database size={14} className="text-primary/80" />
              <span className="font-medium text-slate-400">
                {activeDataset ? activeDataset.filename : "No dataset loaded"}
              </span>
            </span>
            {activeDataset && (
              <>
                <span className="flex items-center gap-1.5 bg-dark-card/60 border border-dark-border px-3 py-1.5 rounded-full">
                  <Rows size={14} className="text-emerald-400/80" />
                  <span className="font-medium text-slate-400">
                    {activeDataset.summary.total_rows.toLocaleString()}
                  </span>{" "}
                  rows
                </span>
                <span className="flex items-center gap-1.5 bg-dark-card/60 border border-dark-border px-3 py-1.5 rounded-full">
                  <Columns size={14} className="text-accent/80" />
                  <span className="font-medium text-slate-400">
                    {activeDataset.summary.total_columns.toLocaleString()}
                  </span>{" "}
                  cols
                </span>
                {activeDataset.created_at && (
                  <span className="flex items-center gap-1.5 bg-dark-card/60 border border-dark-border px-3 py-1.5 rounded-full">
                    <Clock size={14} className="text-slate-500" />
                    <span>
                      Uploaded {new Date(activeDataset.created_at).toLocaleTimeString()}
                    </span>
                  </span>
                )}
              </>
            )}
          </div>
        )}

        <div className="flex flex-col sm:flex-row justify-between items-center gap-3 text-sm text-slate-500">
          <p>&copy; 2026 DataSight AI &mdash; All rights reserved.</p>
          <div className="flex items-center gap-4">
            <a href="#" className="hover:text-primary text-xs">
              Privacy
            </a>
            <a href="#" className="hover:text-primary text-xs">
              Terms
            </a>
            <a href="#" className="hover:text-white" aria-label="GitHub">
              <GithubLogo size={18} />
            </a>
            <span className="text-xs text-slate-500 border border-dark-border px-2 py-0.5 rounded-full font-mono">
              v2.0.0 &bull; Next.js + FastAPI + Supabase
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
