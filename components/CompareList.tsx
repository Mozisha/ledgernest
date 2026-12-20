"use client";

import { useRef } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { Check, X } from "lucide-react";

/**
 * The before/after lists. As they scroll into view, each "before" worry is crossed out in turn,
 * and each "with LedgerNest" point gets its tick, one after another.
 */
export function CompareList({ items, after }: { items: readonly string[]; after: boolean }) {
  const ref = useRef<HTMLUListElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const reduce = useReducedMotion();
  const on = inView || !!reduce;

  return (
    <ul ref={ref} className="space-y-4 p-6 sm:p-10">
      {items.map((t, i) => {
        const delay = reduce ? 0 : 0.35 + i * 0.28;
        return (
          <li key={t} className="flex items-start gap-3 text-[1rem]">
            <motion.span
              className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                after ? "bg-nest-900 text-accent-light" : "bg-red-50 text-red-700/70"
              }`}
              initial={false}
              animate={on ? { scale: 1, rotate: 0, opacity: 1 } : { scale: 0.3, rotate: after ? -90 : 90, opacity: 0 }}
              transition={{ type: "spring", stiffness: 420, damping: 16, delay }}
            >
              {after ? <Check className="h-3.5 w-3.5" aria-hidden /> : <X className="h-3.5 w-3.5" aria-hidden />}
            </motion.span>
            {after ? (
              <span className="text-nest-900">{t}</span>
            ) : (
              // A line drawn through each worry, following the text across line breaks.
              <motion.span
                className="text-muted bg-[linear-gradient(rgba(185,28,28,0.45),rgba(185,28,28,0.45))] bg-[position:0_58%] bg-no-repeat"
                initial={false}
                animate={{ backgroundSize: on ? "100% 1px" : "0% 1px" }}
                transition={{ duration: reduce ? 0 : 0.6, delay: delay + 0.15, ease: [0.22, 1, 0.36, 1] }}
              >
                {t}
              </motion.span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
