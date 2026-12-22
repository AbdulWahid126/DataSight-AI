"use client";

import React from "react";

interface BorderBeamProps {
  size?: number;
  duration?: number;
  delay?: number;
  colorFrom?: string;
  colorTo?: string;
  borderWidth?: number;
  className?: string;
}

/**
 * 21st.dev / Magic UI style animated Border Beam that glides smoothly around
 * any rounded parent container (parent must have `position: relative`).
 */
export function BorderBeam({
  size = 240,
  duration = 10,
  delay = 0,
  colorFrom = "#3b82f6",
  colorTo = "#06b6d4",
  borderWidth = 1.5,
  className = "",
}: BorderBeamProps) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 rounded-[inherit] border border-transparent [mask-clip:padding-box,border-box] [mask-composite:intersect] [mask-image:linear-gradient(transparent,transparent),linear-gradient(#000,#000)] ${className}`}
      style={{ borderWidth: `${borderWidth}px` }}
    >
      <div
        className="border-beam-runner absolute aspect-square"
        style={{
          width: `${size}px`,
          offsetPath: `rect(0 auto auto 0 round 16px)`,
          animationDuration: `${duration}s`,
          animationDelay: `-${delay}s`,
          background: `linear-gradient(to left, ${colorFrom}, ${colorTo}, transparent)`,
        }}
      />
    </div>
  );
}
