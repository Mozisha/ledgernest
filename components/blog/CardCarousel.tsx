"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Children, useCallback, useEffect, useRef, useState } from "react";

/**
 * Horizontal card slider: swipe or scroll on touch, arrows and dots on any screen.
 * Shows about 1 card on phones, 2 on tablets, 3-4 on desktops. It's plain CSS scroll-snap,
 * so it still works (as a scrollable row) before JavaScript loads.
 */
export function CardCarousel({ children, label }: { children: React.ReactNode; label: string }) {
  const track = useRef<HTMLDivElement>(null);
  const [pages, setPages] = useState(1);
  const [page, setPage] = useState(0);
  const items = Children.toArray(children);

  const measure = useCallback(() => {
    const el = track.current;
    if (!el) return;
    const n = Math.max(1, Math.round(el.scrollWidth / el.clientWidth));
    setPages(n);
    setPage(Math.min(n - 1, Math.round(el.scrollLeft / el.clientWidth)));
  }, []);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [measure]);

  const go = (i: number) => {
    const el = track.current;
    if (!el) return;
    const target = Math.max(0, Math.min(pages - 1, i));
    el.scrollTo({ left: target * el.clientWidth, behavior: "smooth" });
  };

  const arrow =
    `${pages === 1 ? "md:hidden" : "md:flex"} hidden h-9 w-9 flex-none items-center justify-center rounded-full border border-line bg-white text-ink shadow-sm transition hover:border-outline hover:bg-nest-900 hover:text-ivory disabled:pointer-events-none disabled:opacity-30`;

  return (
    <div role="region" aria-roledescription="carousel" aria-label={label}>
      <div className="flex items-center gap-4">
        <button type="button" className={arrow} onClick={() => go(page - 1)} disabled={page === 0} aria-label="Previous blogs">
          <ChevronLeft size={16} aria-hidden="true" />
        </button>
        <div
          ref={track}
          onScroll={measure}
          // Cards start at the left edge, in line with the heading above, however few there are.
          // (-mx-2 cancels the cards' own side padding when there are no arrows beside them.)
          className={`-my-4 flex flex-1 ${pages === 1 ? "-mx-2" : ""} snap-x snap-mandatory overflow-x-auto scroll-smooth py-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden`}
        >
          {items.map((child, i) => (
            <div key={i} className="w-[78%] flex-none snap-start px-2 sm:w-1/2 lg:w-1/3 xl:w-1/4">
              {child}
            </div>
          ))}
        </div>
        <button type="button" className={arrow} onClick={() => go(page + 1)} disabled={page >= pages - 1} aria-label="More blogs">
          <ChevronRight size={16} aria-hidden="true" />
        </button>
      </div>

      {pages > 1 ? (
        <div className="mt-8 flex justify-center gap-2.5">
          {Array.from({ length: pages }, (_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => go(i)}
              aria-label={`Show set ${i + 1} of ${pages}`}
              aria-current={i === page ? "true" : undefined}
              className={`h-2.5 rounded-full transition-all ${i === page ? "w-7 bg-nest-800" : "w-2.5 bg-line hover:bg-outline"}`}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}
