"use client";

import { useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { Check } from "lucide-react";

/**
 * Scattered receipts, invoices and bank lines that drop into a tidy, reconciled ledger:
 * "from spreadsheet stress to smart solutions" in one motion. Replays each time it scrolls back into view.
 * Adapted from the trivestack-website ScatterStack.
 */

const entries = [
  { date: "02 Sep", label: "Card receipt · Coffee beans", amount: "-£184.20", kind: "Receipt" },
  { date: "04 Sep", label: "Invoice #1042 · Nessa Ltd", amount: "+£1,250.00", kind: "Invoice" },
  { date: "07 Sep", label: "Bank feed · Stripe payout", amount: "+£3,412.60", kind: "Bank" },
  { date: "11 Sep", label: "Bill · Software subscription", amount: "-£49.00", kind: "Bill" },
  { date: "15 Sep", label: "PAYE · Director salary", amount: "-£1,048.00", kind: "Payroll" },
];

// Where each line starts out, thrown around the panel like papers on a desk.
const scattered = [
  { x: -60, y: 70, rotate: -14 },
  { x: 80, y: -30, rotate: 11 },
  { x: -30, y: -60, rotate: 7 },
  { x: 70, y: 90, rotate: -9 },
  { x: -80, y: 10, rotate: 16 },
];

const paper = ["bg-white", "bg-cream", "bg-white", "bg-sand/70", "bg-white"];

export function ScatterLedger() {
  const ref = useRef<HTMLDivElement>(null);
  const mostlyVisible = useInView(ref, { amount: 0.55 });
  const onScreen = useInView(ref);
  const reduce = useReducedMotion();
  const [stacked, setStacked] = useState(false);

  // Adjusted during render rather than in an effect. Only reset once fully off screen, so nobody sees the papers jump back.
  if (mostlyVisible && !stacked) setStacked(true);
  else if (!onScreen && stacked) setStacked(false);

  const settled = reduce || stacked;

  return (
    <div ref={ref} aria-hidden="true" className="relative rounded-[20px] bg-nest-900 p-5 sm:p-7">
      <div className="mb-5 flex items-center justify-between text-ivory">
        <p className="font-display text-[1.2rem]">September ledger</p>
        <motion.span
          className="flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-[0.7rem] font-semibold text-nest-950"
          animate={settled ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.8 }}
          transition={{ delay: settled && !reduce ? 1.9 : 0, type: "spring", stiffness: 300, damping: 18 }}
        >
          <Check className="h-3.5 w-3.5" /> Reconciled
        </motion.span>
      </div>

      <ul className="space-y-2">
        {entries.map((e, i) => (
          <motion.li
            key={e.label}
            className={`grid grid-cols-[3.4rem_1fr_auto] items-center gap-3 rounded-xl px-4 py-3 text-[0.82rem] text-nest-900 shadow-[0_10px_24px_-14px_rgba(0,0,0,0.5)] ${paper[i]}`}
            initial={scattered[i]}
            animate={settled ? { x: 0, y: 0, rotate: 0 } : scattered[i]}
            transition={
              reduce || !settled
                ? { duration: 0 }
                : { type: "spring", stiffness: 160, damping: 14, delay: 0.3 + i * 0.22 }
            }
          >
            <span className="text-[0.72rem] text-muted">{e.date}</span>
            <span className="truncate">
              {e.label}
              <span className="ml-2 hidden rounded bg-nest-900/5 px-1.5 py-0.5 text-[0.65rem] text-muted sm:inline">{e.kind}</span>
            </span>
            <span className={`flex items-center gap-2 font-medium tabular-nums ${e.amount.startsWith("+") ? "text-nest-700" : ""}`}>
              {e.amount}
              <motion.span
                className="flex h-4 w-4 items-center justify-center rounded-full bg-nest-700 text-ivory"
                animate={settled ? { scale: 1, opacity: 1 } : { scale: 0, opacity: 0 }}
                transition={{ delay: settled && !reduce ? 1.2 + i * 0.12 : 0, type: "spring", stiffness: 400, damping: 15 }}
              >
                <Check className="h-2.5 w-2.5" strokeWidth={3} />
              </motion.span>
            </span>
          </motion.li>
        ))}
      </ul>

      <motion.div
        className="mt-4 flex items-center justify-between border-t border-ivory/15 pt-4 text-ivory"
        animate={settled ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
        transition={{ delay: settled && !reduce ? 1.8 : 0, duration: 0.6 }}
      >
        <span className="text-[0.8rem] text-ivory/60">Net movement</span>
        <span className="font-display text-[1.3rem] text-accent-light">+£3,381.40</span>
      </motion.div>
    </div>
  );
}
