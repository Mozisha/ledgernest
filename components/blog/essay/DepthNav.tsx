"use client";

import { useEffect, useState } from "react";

const ALL = [
  { id: "spark", label: "Spark" },
  { id: "blog", label: "Blog" },
  { id: "evidence", label: "Evidence" },
] as const;

/** Spark / Blog / Evidence anchors; highlights the section being read. */
export function DepthNav({ show }: { show: readonly string[] }) {
  const sections = ALL.filter((s) => show.includes(s.id));
  const [active, setActive] = useState<string>(sections[0]?.id ?? "blog");

  useEffect(() => {
    const els = ALL.map((s) => document.getElementById(s.id)).filter((el): el is HTMLElement => !!el);
    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-10% 0px -60% 0px" },
    );
    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);

  if (sections.length < 2) return null;

  return (
    <nav
      aria-label="Reading depth"
      className="mb-7 flex flex-wrap gap-x-6 border-b border-line font-sans text-sm font-semibold"
    >
      {sections.map((s) => {
        const on = active === s.id;
        return (
          <a
            key={s.id}
            href={`#${s.id}`}
            aria-current={on ? "location" : undefined}
            className={`-mb-px inline-flex min-h-11 items-center border-b-[3px] ${
              on ? "border-nest-800 text-nest-800" : "border-transparent text-ink"
            }`}
          >
            {s.label}
          </a>
        );
      })}
    </nav>
  );
}
