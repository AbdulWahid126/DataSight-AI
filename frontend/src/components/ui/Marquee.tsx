"use client";

import React from "react";

interface MarqueeProps {
  items: string[];
  className?: string;
}

/**
 * 21st.dev / Magic UI style infinite horizontal marquee that pauses on hover
 * and stays static under prefers-reduced-motion.
 */
export function Marquee({ items, className = "" }: MarqueeProps) {
  const doubled = [...items, ...items];
  return (
    <div
      className={`group relative flex overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)] ${className}`}
    >
      <div className="marquee-track flex shrink-0 items-center gap-3 group-hover:[animation-play-state:paused]">
        {doubled.map((item, idx) => (
          <span
            key={`${item}-${idx}`}
            className="whitespace-nowrap rounded-full border border-dark-border bg-dark-card/70 px-4 py-1.5 text-xs font-mono text-slate-300"
          >
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}
