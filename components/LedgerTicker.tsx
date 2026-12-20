"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { Check } from "lucide-react";

/** A small worked example per service (illustrative figures, shown as such). */
const examples: Record<string, { title: string; rows: [string, string][]; done: string }> = {
  bookkeeping: {
    title: "This week's bank feed",
    rows: [
      ["Stripe payout", "+£3,412.60"],
      ["Card receipt · Supplies", "−£84.20"],
      ["Invoice #1042 paid", "+£1,250.00"],
      ["Software subscription", "−£49.00"],
    ],
    done: "All reconciled",
  },
  "tax-filing": {
    title: "Self Assessment",
    rows: [
      ["Trading income", "£48,200"],
      ["Allowable expenses", "−£9,750"],
      ["Personal allowance", "applied"],
      ["Payments on account", "planned"],
    ],
    done: "Ready to file",
  },
  "vat-compliance": {
    title: "VAT return · Q3",
    rows: [
      ["Output VAT on sales", "£6,840.00"],
      ["Input VAT on purchases", "−£2,115.40"],
      ["Net VAT due", "£4,724.60"],
      ["Digital records (MTD)", "linked"],
    ],
    done: "Submitted",
  },
  "financial-reporting": {
    title: "Monthly snapshot",
    rows: [
      ["Revenue vs last month", "+12%"],
      ["Gross margin", "41%"],
      ["Cash in bank", "£28,300"],
      ["13-week forecast", "updated"],
    ],
    done: "Pack sent",
  },
};

/**
 * Rows arrive one by one and get ticked, then the total is stamped. Loops gently while on screen,
 * so the card keeps a quiet sign of work being done. Still for visitors who prefer reduced motion.
 */
export function LedgerTicker({ slug }: { slug: string }) {
  const ex = examples[slug] ?? examples.bookkeeping;
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "-60px" });
  const reduce = useReducedMotion();
  const steps = ex.rows.length + 3; // rows, then the stamp, then a pause
  const [frame, setFrame] = useState(0);

  useEffect(() => {
    if (reduce || !inView) return;
    const id = setInterval(() => setFrame((f) => (f + 1) % (steps + 1)), 750);
    return () => clearInterval(id);
  }, [inView, reduce, steps]);

  const shown = reduce ? ex.rows.length : Math.min(frame, ex.rows.length);
  const stamped = reduce || frame > ex.rows.length;

  return (
    <div ref={ref} aria-hidden className="relative rounded-2xl border border-nest-900/8 bg-white p-4">
      <div className="flex items-center justify-between text-[11px] font-semibold text-muted">
        <span>{ex.title}</span>
        <span className="font-normal">Example</span>
      </div>
      <ul className="mt-3 space-y-1.5">
        {ex.rows.map(([label, value], i) => {
          const on = i < shown;
          return (
            <motion.li
              key={label}
              className="flex items-center justify-between gap-3 rounded-lg px-3 py-2 text-[12px]"
              initial={false}
              animate={{
                opacity: on ? 1 : 0.25,
                x: on ? 0 : 12,
                backgroundColor: on ? "rgba(0,0,0,0.035)" : "rgba(0,0,0,0)",
              }}
              transition={{ type: "spring", stiffness: 260, damping: 24 }}
            >
              <span className="truncate text-nest-900">{label}</span>
              <span className="flex items-center gap-2 tabular-nums text-nest-900">
                {value}
                <motion.span
                  className="flex h-4 w-4 items-center justify-center rounded-full bg-accent text-nest-950"
                  initial={false}
                  animate={{ scale: on ? 1 : 0 }}
                  transition={{ type: "spring", stiffness: 500, damping: 18, delay: on ? 0.15 : 0 }}
                >
                  <Check className="h-2.5 w-2.5" strokeWidth={3} />
                </motion.span>
              </span>
            </motion.li>
          );
        })}
      </ul>
      <motion.span
        className="absolute right-4 bottom-[-12px] rotate-[-8deg] rounded-md border-2 border-accent-deep bg-white px-2 py-0.5 text-[10px] font-bold tracking-[0.18em] text-accent-deep uppercase"
        initial={false}
        animate={stamped ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 1.8 }}
        transition={{ type: "spring", stiffness: 400, damping: 18 }}
      >
        {ex.done}
      </motion.span>
    </div>
  );
}
