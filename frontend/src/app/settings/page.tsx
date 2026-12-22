"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Code,
  Gear,
  Info,
  SignOut,
  SlidersHorizontal,
  UserCircle,
  Warning,
  WarningOctagon,
} from "@phosphor-icons/react";
import { api, friendlyError } from "@/lib/api";
import { useTheme } from "@/components/ThemeProvider";
import { useToast } from "@/components/ToastProvider";
import { useAuth } from "@/components/AuthContext";
import { useDataset } from "@/components/DatasetContext";

type ModalAction = "clearHistory" | "resetApp" | null;

export default function SettingsPage() {
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const { showToast } = useToast();
  const { user, configured, signOut } = useAuth();
  const { clearActiveDataset } = useDataset();

  const [notifications, setNotifications] = useState(true);
  const [autoSave, setAutoSave] = useState(true);
  const [modalAction, setModalAction] = useState<ModalAction>(null);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    if (!user || !configured) return;
    api
      .getSettings()
      .then((res) => {
        if (res.settings) {
          setNotifications(res.settings.notifications !== false);
          setAutoSave(res.settings.auto_save !== false);
          if (res.settings.theme === "light" || res.settings.theme === "dark") {
            setTheme(res.settings.theme);
          }
        }
      })
      .catch(() => {
        // Keep local defaults if backend unreachable
      });
  }, [user, configured, setTheme]);

  const persistSetting = async (partial: {
    theme?: "dark" | "light";
    notifications?: boolean;
    auto_save?: boolean;
  }) => {
    if (!user || !configured) return;
    try {
      await api.updateSettings(partial);
    } catch (err) {
      showToast(friendlyError(err), "error");
    }
  };

  const handleConfirmModal = async () => {
    if (!modalAction) return;
    setConfirming(true);
    try {
      if (modalAction === "clearHistory") {
        await api.clearHistory();
        clearActiveDataset();
        showToast("All dataset history cleared from Supabase.", "success");
      } else {
        await api.resetAccountData();
        clearActiveDataset();
        setTheme("dark");
        setNotifications(true);
        setAutoSave(true);
        showToast("Account data and settings reset.", "success");
        router.push("/dashboard");
      }
    } catch (err) {
      showToast(friendlyError(err), "error");
    } finally {
      setConfirming(false);
      setModalAction(null);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-mono font-bold text-white tracking-tight flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center border border-primary/30">
            <Gear size={24} className="text-primary" />
          </div>
          Settings
        </h1>
        <p className="text-slate-400 mt-2">
          Manage your account preferences synced with Supabase.
        </p>
      </div>

      <div className="space-y-6">
        {user && (
          <section className="glass-card rounded-2xl border border-dark-border p-6 shadow-glass">
            <h3 className="font-semibold text-lg flex items-center gap-2 mb-4 border-b border-dark-border pb-3 text-white">
              <UserCircle size={20} className="text-primary" /> Account
            </h3>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs text-slate-400">Signed in as</p>
                <p className="text-white font-medium">{user.email}</p>
              </div>
              <button
                onClick={signOut}
                className="bg-dark-bg hover:bg-red-500/15 text-red-400 border border-red-500/30 px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 self-start"
              >
                <SignOut size={16} /> Sign Out
              </button>
            </div>
          </section>
        )}

        <section className="glass-card rounded-2xl border border-dark-border p-6 shadow-glass">
          <h3 className="font-semibold text-lg flex items-center gap-2 mb-6 border-b border-dark-border pb-3 text-white">
            <SlidersHorizontal size={20} className="text-accent" /> Application Settings
          </h3>

          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white font-medium">Light Theme</p>
                <p className="text-sm text-slate-400">Switch between Dark and Light mode</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={theme === "light"}
                  onChange={(e) => {
                    const next = e.target.checked ? "light" : "dark";
                    setTheme(next);
                    showToast(`${next === "light" ? "Light" : "Dark"} mode enabled.`, "info");
                    void persistSetting({ theme: next });
                  }}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-dark-bg border border-dark-border rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-slate-300 after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary peer-checked:after:bg-white" />
              </label>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="text-white font-medium">In-App Notifications</p>
                <p className="text-sm text-slate-400">
                  Show floating toast notifications for actions
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={notifications}
                  onChange={(e) => {
                    setNotifications(e.target.checked);
                    showToast("Notifications preference updated.", "info");
                    void persistSetting({ notifications: e.target.checked });
                  }}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-dark-bg border border-dark-border rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-slate-300 after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary peer-checked:after:bg-white" />
              </label>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="text-white font-medium">Auto Save Datasets</p>
                <p className="text-sm text-slate-400">
                  Automatically save uploaded datasets to Supabase History
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoSave}
                  onChange={(e) => {
                    setAutoSave(e.target.checked);
                    showToast("Auto-save preference updated.", "info");
                    void persistSetting({ auto_save: e.target.checked });
                  }}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-dark-bg border border-dark-border rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-slate-300 after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary peer-checked:after:bg-white" />
              </label>
            </div>
          </div>
        </section>

        <section className="glass-card rounded-2xl border border-dark-border p-6 shadow-glass">
          <h3 className="font-semibold text-lg flex items-center gap-2 mb-6 border-b border-dark-border pb-3 text-white">
            <Info size={20} className="text-emerald-400" /> Project Information
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="bg-dark-bg/50 p-4 rounded-xl border border-dark-border">
              <p className="text-slate-400 mb-1">Application Name</p>
              <p className="text-white font-medium">DataSight AI</p>
            </div>
            <div className="bg-dark-bg/50 p-4 rounded-xl border border-dark-border">
              <p className="text-slate-400 mb-1">Version</p>
              <p className="text-white font-medium">v2.0.0 (Next.js + FastAPI + Supabase)</p>
            </div>
            <div className="bg-dark-bg/50 p-4 rounded-xl border border-dark-border">
              <p className="text-slate-400 mb-1">Frontend / Backend</p>
              <p className="text-white font-medium">Next.js 16 &bull; FastAPI (Python 3.12)</p>
            </div>
            <div className="bg-dark-bg/50 p-4 rounded-xl border border-dark-border">
              <p className="text-slate-400 mb-1">Database & Auth</p>
              <p className="text-white font-medium">Supabase Postgres, Auth & Storage</p>
            </div>
          </div>
        </section>

        <section className="glass-card rounded-2xl border border-dark-border p-6 shadow-glass">
          <h3 className="font-semibold text-lg flex items-center gap-2 mb-4 border-b border-dark-border pb-3 text-white">
            <Code size={20} className="text-purple-400" /> Developer Information
          </h3>
          <div className="flex flex-col gap-2 text-sm">
            <div className="flex justify-between items-center py-2 border-b border-dark-border/50">
              <span className="text-slate-400">Team Name</span>
              <span className="text-white font-medium">AI Hackers</span>
            </div>
            <div className="flex justify-between items-center py-2">
              <span className="text-slate-400">Origin</span>
              <span className="text-white font-medium">SMIT AI Data Analysis Hackathon</span>
            </div>
          </div>
        </section>

        <section className="glass-card rounded-2xl border border-red-500/30 p-6 shadow-[0_0_15px_rgba(239,68,68,0.1)] relative overflow-hidden">
          <div className="absolute top-0 left-0 w-2 h-full bg-red-500" />
          <h3 className="font-semibold text-lg flex items-center gap-2 mb-6 border-b border-dark-border pb-3 text-red-400">
            <WarningOctagon size={20} /> Danger Zone
          </h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between bg-dark-bg/50 p-4 rounded-xl border border-dark-border gap-4">
              <div>
                <p className="text-white font-medium">Clear History</p>
                <p className="text-sm text-slate-400">
                  Permanently delete all your uploaded datasets, chats, and charts from Supabase.
                </p>
              </div>
              <button
                onClick={() => setModalAction("clearHistory")}
                className="bg-dark-bg hover:bg-red-500/20 text-red-400 border border-red-500/30 px-4 py-2 rounded-lg font-medium text-sm flex-shrink-0"
              >
                Clear History
              </button>
            </div>
            <div className="flex items-center justify-between bg-dark-bg/50 p-4 rounded-xl border border-dark-border gap-4">
              <div>
                <p className="text-white font-medium">Reset Account Data</p>
                <p className="text-sm text-slate-400">
                  Clear all datasets, analyses, chats, charts, and saved preferences.
                </p>
              </div>
              <button
                onClick={() => setModalAction("resetApp")}
                className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg font-medium text-sm flex-shrink-0"
              >
                Reset Data
              </button>
            </div>
          </div>
        </section>
      </div>

      {modalAction && (
        <div className="fixed inset-0 z-[100] bg-dark-bg/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-dark-card border border-dark-border rounded-2xl max-w-md w-full p-6 shadow-2xl animate-scale-in">
            <div className="w-12 h-12 rounded-full bg-red-500/20 flex items-center justify-center border border-red-500/30 text-red-400 mb-4">
              <Warning size={24} />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">
              {modalAction === "clearHistory" ? "Clear All History" : "Reset Account Data"}
            </h3>
            <p className="text-slate-400 mb-6 text-sm">
              {modalAction === "clearHistory"
                ? "Are you sure you want to permanently delete all your datasets, charts, and chats?"
                : "Are you sure you want to completely reset all your stored data and preferences?"}
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setModalAction(null)}
                className="px-4 py-2 rounded-lg font-medium text-slate-300 hover:text-white hover:bg-dark-border"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmModal}
                disabled={confirming}
                className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg font-medium disabled:opacity-60"
              >
                {confirming ? "Deleting..." : "Confirm"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
