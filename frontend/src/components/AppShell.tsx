"use client";

import React from "react";
import { Warning } from "@phosphor-icons/react";
import { ThemeProvider } from "@/components/ThemeProvider";
import { ToastProvider } from "@/components/ToastProvider";
import { AuthProvider, useAuth } from "@/components/AuthContext";
import { DatasetProvider } from "@/components/DatasetContext";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

function SupabaseSetupBanner() {
  const { configured } = useAuth();
  if (configured) return null;
  return (
    <div className="bg-amber-500/10 border-b border-amber-500/30 text-amber-200 text-xs px-4 py-2.5">
      <div className="max-w-7xl mx-auto flex items-center gap-2">
        <Warning size={16} className="text-amber-400 flex-shrink-0" />
        <span>
          <strong>Supabase keys pending:</strong> Run <code>supabase/schema.sql</code> in Supabase
          SQL Editor, then fill in <code>frontend/.env.local</code> and <code>backend/.env</code>{" "}
          to enable Login, uploads, and cloud persistence.
        </span>
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <DatasetProvider>
            <Navbar />
            <SupabaseSetupBanner />
            <main className="flex-grow w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
              {children}
            </main>
            <Footer />
          </DatasetProvider>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
