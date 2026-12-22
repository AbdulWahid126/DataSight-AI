"use client";

import React, { createContext, useCallback, useContext, useRef, useState } from "react";
import { CheckCircle, Info, Warning, X, XCircle } from "@phosphor-icons/react";

type ToastType = "success" | "error" | "warning" | "info";

interface ToastItem {
  id: string;
  message: string;
  type: ToastType;
  duration: number;
}

interface ToastContextValue {
  showToast: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextValue>({
  showToast: () => {},
});

export function useToast() {
  return useContext(ToastContext);
}

const CONFIG: Record<
  ToastType,
  { bar: string; ring: string; bg: string; text: string; label: string }
> = {
  success: {
    bar: "bg-emerald-500",
    ring: "border-emerald-500/40",
    bg: "bg-emerald-500/10",
    text: "text-emerald-300",
    label: "Success",
  },
  error: {
    bar: "bg-red-500",
    ring: "border-red-500/40",
    bg: "bg-red-500/10",
    text: "text-red-300",
    label: "Error",
  },
  warning: {
    bar: "bg-amber-500",
    ring: "border-amber-500/40",
    bg: "bg-amber-500/10",
    text: "text-amber-300",
    label: "Warning",
  },
  info: {
    bar: "bg-blue-500",
    ring: "border-blue-500/40",
    bg: "bg-blue-500/10",
    text: "text-blue-300",
    label: "Info",
  },
};

function ToastIcon({ type, className }: { type: ToastType; className: string }) {
  if (type === "success") return <CheckCircle size={20} className={className} />;
  if (type === "error") return <XCircle size={20} className={className} />;
  if (type === "warning") return <Warning size={20} className={className} />;
  return <Info size={20} className={className} />;
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const activeMessages = useRef<Set<string>>(new Set());

  const dismiss = useCallback((id: string, message: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
    activeMessages.current.delete(message);
  }, []);

  const showToast = useCallback(
    (message: string, type: ToastType = "info") => {
      if (activeMessages.current.has(message)) return;
      activeMessages.current.add(message);

      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const duration = type === "error" ? 7000 : type === "warning" ? 6000 : 5000;

      setToasts((prev) => {
        const next = prev.length >= 4 ? prev.slice(1) : prev;
        return [...next, { id, message, type, duration }];
      });

      setTimeout(() => dismiss(id, message), duration);
    },
    [dismiss]
  );

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        id="flash-container"
        className="fixed top-20 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none"
      >
        {toasts.map((t) => {
          const c = CONFIG[t.type];
          return (
            <div
              key={t.id}
              className={`pointer-events-auto relative overflow-hidden flex items-start gap-3 p-4 pr-10 rounded-xl border backdrop-blur-md shadow-xl animate-fade-in ${c.bg} ${c.ring}`}
            >
              <div className={`absolute left-0 top-0 bottom-0 w-1 ${c.bar}`} />
              <ToastIcon type={t.type} className={`mt-0.5 flex-shrink-0 ${c.text}`} />
              <div className="flex-grow min-w-0">
                <p className={`text-xs font-semibold ${c.text} mb-0.5 uppercase tracking-wide`}>
                  {c.label}
                </p>
                <p className="text-sm text-slate-200 leading-snug break-words">{t.message}</p>
              </div>
              <button
                onClick={() => dismiss(t.id, t.message)}
                className="absolute top-3 right-3 text-slate-400 hover:text-white transition-colors"
                aria-label="Dismiss"
              >
                <X size={14} />
              </button>
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-dark-border/50">
                <div
                  className={`${c.bar} h-full`}
                  style={{ animation: `toastProgress ${t.duration}ms linear forwards` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}
