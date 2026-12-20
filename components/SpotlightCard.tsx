"use client";

import type { ReactNode } from "react";

/** A card with a soft accent-coloured glow that follows the pointer. */
export function SpotlightCard({ children, className = "", dark = false }: { children: ReactNode; className?: string; dark?: boolean }) {
  return (
    <div
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty("--x", `${e.clientX - r.left}px`);
        e.currentTarget.style.setProperty("--y", `${e.clientY - r.top}px`);
      }}
      className={`group/spot relative isolate overflow-hidden rounded-[20px] border transition-all duration-700 ease-premium hover:-translate-y-1 ${
        dark
          ? "border-ivory/10 bg-nest-900/60 hover:border-accent/40"
          : "border-nest-900/8 bg-white hover:border-accent/50 hover:shadow-[0_30px_60px_-30px_rgba(21,21,23,0.35)]"
      } ${className}`}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity duration-500 group-hover/spot:opacity-100"
        style={{
          background: `radial-gradient(420px circle at var(--x, 50%) var(--y, 50%), ${
            dark ? "color-mix(in oklab, var(--color-accent) 16%, transparent)" : "color-mix(in oklab, var(--color-accent) 14%, transparent)"
          }, transparent 65%)`,
        }}
      />
      {children}
    </div>
  );
}
