"use client";

import React from "react";
import Link from "next/link";

interface ShimmerButtonProps {
  href: string;
  children: React.ReactNode;
  className?: string;
}

/**
 * 21st.dev / Magic UI style Shimmer CTA button with an animated light sweep
 * orbiting its border.
 */
export function ShimmerButton({ href, children, className = "" }: ShimmerButtonProps) {
  return (
    <Link
      href={href}
      className={`group relative inline-flex items-center justify-center rounded-xl p-[1.5px] overflow-hidden shadow-primary-glow transition-transform duration-200 hover:-translate-y-0.5 ${className}`}
    >
      <span
        aria-hidden="true"
        className="shimmer-spin absolute inset-[-180%] bg-[conic-gradient(from_0deg,transparent_0_240deg,#06b6d4_290deg,#f59e0b_325deg,#3b82f6_360deg)]"
      />
      <span className="relative z-10 inline-flex w-full items-center justify-center gap-2 rounded-[10.5px] bg-primary px-7 py-3 text-sm sm:text-base font-semibold text-white group-hover:bg-primary-hover transition-colors on-solid-white">
        {children}
      </span>
    </Link>
  );
}
