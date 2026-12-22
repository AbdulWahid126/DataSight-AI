"use client";

import React from "react";

const PULSING_CELLS = [
  { col: 2, row: 1, delay: "0s", dur: "4.2s" },
  { col: 5, row: 2, delay: "1.1s", dur: "5.1s" },
  { col: 9, row: 1, delay: "0.6s", dur: "4.6s" },
  { col: 12, row: 3, delay: "2.0s", dur: "5.5s" },
  { col: 4, row: 4, delay: "1.5s", dur: "4.9s" },
  { col: 8, row: 4, delay: "0.3s", dur: "5.2s" },
  { col: 14, row: 2, delay: "2.4s", dur: "4.5s" },
  { col: 1, row: 3, delay: "1.8s", dur: "5.8s" },
  { col: 11, row: 5, delay: "0.9s", dur: "4.7s" },
  { col: 6, row: 5, delay: "2.8s", dur: "5.0s" },
];

/**
 * 21st.dev style Animated Grid Pattern with radial mask fade and softly
 * pulsing data cells behind the hero section.
 */
export function AnimatedGridPattern() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 -top-12 h-[640px] overflow-hidden -z-10 [mask-image:radial-gradient(ellipse_75%_65%_at_50%_20%,#000_45%,transparent_100%)]"
    >
      <svg className="h-full w-full" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern
            id="ds-animated-grid"
            width="64"
            height="64"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 64 0 L 0 0 0 64"
              fill="none"
              stroke="rgba(59,130,246,0.14)"
              strokeWidth="1"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#ds-animated-grid)" />
        {PULSING_CELLS.map((cell, i) => (
          <rect
            key={i}
            x={cell.col * 64 + 1}
            y={cell.row * 64 + 1}
            width="62"
            height="62"
            rx="4"
            fill="rgba(59, 130, 246, 0.22)"
            className="grid-cell-pulse"
            style={{
              animationDelay: cell.delay,
              animationDuration: cell.dur,
            }}
          />
        ))}
      </svg>

      {/* Dual ambient aurora spotlights */}
      <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[900px] h-[360px] rounded-full bg-gradient-to-r from-primary/25 via-accent/20 to-amber-500/15 blur-[110px]" />
    </div>
  );
}
