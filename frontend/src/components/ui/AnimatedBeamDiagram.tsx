"use client";

import React from "react";
import { Cpu, Database, FileCsv, ShieldCheck, Sparkle } from "@phosphor-icons/react";

/**
 * 21st.dev style Animated Beam Architecture Diagram showing live glowing
 * packets flowing from CSV -> FastAPI -> Pandas / Gemini -> Supabase RLS.
 */
export function AnimatedBeamDiagram() {
  return (
    <div className="relative w-full rounded-2xl bg-dark-bg/70 border border-dark-border p-5 sm:p-8 overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(59,130,246,0.1),transparent_70%)]"
      />

      <div className="relative">
        {/* Desktop SVG Beam Connectors */}
        <svg
          viewBox="0 0 800 220"
          className="hidden md:block w-full h-56"
          aria-label="DataSight AI animated data pipeline diagram"
          role="img"
        >
          <defs>
            <linearGradient id="beamBlue" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#3b82f6" stopOpacity="0" />
              <stop offset="50%" stopColor="#06b6d4" stopOpacity="1" />
              <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="beamGreen" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0" />
              <stop offset="50%" stopColor="#34d399" stopOpacity="1" />
              <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="beamAmber" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#f59e0b" stopOpacity="0" />
              <stop offset="50%" stopColor="#fbbf24" stopOpacity="1" />
              <stop offset="100%" stopColor="#06b6d4" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Static base paths */}
          <path d="M 110 110 C 200 110, 210 55, 310 55" fill="none" stroke="rgba(148,163,184,0.2)" strokeWidth="2" />
          <path d="M 110 110 C 200 110, 210 165, 310 165" fill="none" stroke="rgba(148,163,184,0.2)" strokeWidth="2" />
          <path d="M 490 55 C 570 55, 590 110, 680 110" fill="none" stroke="rgba(148,163,184,0.2)" strokeWidth="2" />
          <path d="M 490 165 C 570 165, 590 110, 680 110" fill="none" stroke="rgba(148,163,184,0.2)" strokeWidth="2" />

          {/* Animated glowing traveling beams */}
          <path
            d="M 110 110 C 200 110, 210 55, 310 55"
            fill="none"
            stroke="url(#beamGreen)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray="65 260"
            className="beam-flow"
          />
          <path
            d="M 110 110 C 200 110, 210 165, 310 165"
            fill="none"
            stroke="url(#beamBlue)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray="65 260"
            className="beam-flow-delayed"
          />
          <path
            d="M 490 55 C 570 55, 590 110, 680 110"
            fill="none"
            stroke="url(#beamGreen)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray="65 260"
            className="beam-flow-delayed"
          />
          <path
            d="M 490 165 C 570 165, 590 110, 680 110"
            fill="none"
            stroke="url(#beamAmber)"
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray="65 260"
            className="beam-flow"
          />

          {/* Nodes positioned via foreignObject for crisp React icons */}
          <foreignObject x="16" y="70" width="140" height="80">
            <div className="h-full flex flex-col items-center justify-center rounded-xl bg-dark-card border border-dark-border shadow-lg px-2">
              <FileCsv size={22} className="text-primary mb-1" />
              <span className="text-xs font-mono font-semibold text-white">Your CSV</span>
              <span className="text-[10px] text-slate-400">Up to 25 MB</span>
            </div>
          </foreignObject>

          <foreignObject x="305" y="15" width="190" height="80">
            <div className="h-full flex flex-col items-center justify-center rounded-xl bg-dark-card border border-emerald-500/35 shadow-lg px-3">
              <div className="flex items-center gap-1.5 text-emerald-400 mb-0.5">
                <Cpu size={18} />
                <span className="text-xs font-mono font-semibold">Pandas Engine</span>
              </div>
              <span className="text-[10px] text-slate-400 text-center">
                Exact stats, IQR &amp; Matplotlib
              </span>
            </div>
          </foreignObject>

          <foreignObject x="305" y="125" width="190" height="80">
            <div className="h-full flex flex-col items-center justify-center rounded-xl bg-dark-card border border-accent/35 shadow-lg px-3">
              <div className="flex items-center gap-1.5 text-accent mb-0.5">
                <Sparkle size={18} />
                <span className="text-xs font-mono font-semibold">Gemini AI Layer</span>
              </div>
              <span className="text-[10px] text-slate-400 text-center">
                Narratives, risks &amp; strategy
              </span>
            </div>
          </foreignObject>

          <foreignObject x="634" y="70" width="150" height="80">
            <div className="h-full flex flex-col items-center justify-center rounded-xl bg-dark-card border border-purple-500/35 shadow-lg px-2">
              <div className="flex items-center gap-1.5 text-purple-400 mb-0.5">
                <Database size={18} />
                <span className="text-xs font-mono font-semibold">Supabase</span>
              </div>
              <span className="text-[10px] text-slate-400 flex items-center gap-1">
                <ShieldCheck size={11} className="text-emerald-400" /> RLS Private
              </span>
            </div>
          </foreignObject>
        </svg>

        {/* Mobile Stacked Flow */}
        <div className="md:hidden grid grid-cols-1 gap-3">
          {[
            { label: "Your CSV", sub: "Up to 25 MB upload", Icon: FileCsv, cls: "border-primary/30 text-primary" },
            { label: "Pandas Engine", sub: "Exact stats, IQR & charts", Icon: Cpu, cls: "border-emerald-500/30 text-emerald-400" },
            { label: "Gemini AI Layer", sub: "Executive reports & context", Icon: Sparkle, cls: "border-accent/30 text-accent" },
            { label: "Supabase RLS", sub: "Private DB & Storage per user", Icon: Database, cls: "border-purple-500/30 text-purple-400" },
          ].map(({ label, sub, Icon, cls }) => (
            <div
              key={label}
              className={`rounded-xl bg-dark-card border p-3.5 flex items-center gap-3 ${cls.split(" ")[0]}`}
            >
              <Icon size={22} className={cls.split(" ")[1]} />
              <div>
                <p className="text-xs font-mono font-semibold text-white">{label}</p>
                <p className="text-[11px] text-slate-400">{sub}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
