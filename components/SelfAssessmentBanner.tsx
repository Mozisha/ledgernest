"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, X } from "lucide-react";
import { daysToDeadline, selfAssessment } from "@/lib/self-assessment";

const DISMISSED_KEY = "sa-banner-dismissed-2027";

/**
 * Slim Self Assessment countdown above the navigation. Folds away once the page is scrolled or the phone menu is open,
 * stays away after "×", and stops showing after the deadline. Rendered after load, since it depends on today's date.
 */
export function SelfAssessmentBanner({ collapsed }: { collapsed: boolean }) {
  const pathname = usePathname();
  const [days, setDays] = useState<number | null>(null);
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      if (localStorage.getItem(DISMISSED_KEY)) return;
    } catch {}
    // eslint-disable-next-line react-hooks/set-state-in-effect -- today's date is only known in the browser
    setDays(daysToDeadline());
  }, []);

  const hidden = days === null || pathname.startsWith(selfAssessment.checklistPath);

  // Tell page headers how tall the banner is (its full height, even while folded away on scroll), so they leave room.
  useEffect(() => {
    const root = document.documentElement.style;
    const el = bar.current;
    if (hidden || !el) {
      root.setProperty("--sa-banner", "0px");
      return;
    }
    const set = () => root.setProperty("--sa-banner", `${el.offsetHeight}px`);
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    return () => {
      ro.disconnect();
      root.setProperty("--sa-banner", "0px");
    };
  }, [hidden]);

  if (hidden) return null;

  const dismiss = () => {
    try {
      localStorage.setItem(DISMISSED_KEY, "1");
    } catch {}
    setDays(null);
  };

  const left = days === 0 ? "Today is the deadline" : `${days} ${days === 1 ? "day" : "days"} left`;

  return (
    <div
      className={`grid transition-[grid-template-rows] duration-500 ease-premium ${collapsed ? "grid-rows-[0fr]" : "grid-rows-[1fr]"}`}
      aria-hidden={collapsed || undefined}
    >
      <div className="overflow-hidden">
        <div ref={bar} className="bg-accent-light text-nest-950">
          <div className="container-x flex min-h-10 items-center justify-center gap-3 py-2 text-center text-[0.82rem] sm:text-[0.88rem]">
            <p className="m-0">
              <strong className="font-semibold">
                <span className="sm:hidden">Tax return due 31 Jan.</span>
                <span className="hidden sm:inline">Self Assessment deadline: {selfAssessment.deadlineLabel}.</span>
              </strong>{" "}
              <span className="hidden sm:inline">{left}. </span>
              <Link
                href={selfAssessment.checklistPath}
                tabIndex={collapsed ? -1 : undefined}
                className="inline-flex items-center gap-1 font-semibold underline underline-offset-4"
              >
                <span className="sm:hidden">Free checklist</span>
                <span className="hidden sm:inline">Get the free document checklist</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden />
              </Link>
            </p>
            <button
              type="button"
              onClick={dismiss}
              tabIndex={collapsed ? -1 : undefined}
              aria-label="Hide the Self Assessment banner"
              className="-mr-2 flex h-8 w-8 flex-none items-center justify-center rounded-full transition-colors hover:bg-nest-950/10"
            >
              <X className="h-4 w-4" aria-hidden />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
