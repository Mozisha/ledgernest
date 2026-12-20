"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  motion,
  useInView,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { Check, FileText, Landmark, Link2, MessageCircle, ReceiptText } from "lucide-react";
import { onboarding } from "@/lib/onboarding";

/**
 * How onboarding works, as a pinned stack: while the section is pinned, scrolling brings each step card up
 * onto the pile; the cards behind shrink and peek out, and the front card's small illustration plays.
 * Adapted from the consultancy-website and trivestack-website StepCards.
 */

// From the back of the stack to the front, ending on the darkest card.
const cardColours = [
  { card: "bg-cream text-nest-900", panel: "bg-white/70", number: "text-nest-900/[0.05]" },
  { card: "bg-sand text-nest-900", panel: "bg-white/55", number: "text-nest-900/[0.06]" },
  { card: "bg-accent-light text-nest-950", panel: "bg-white/45", number: "text-nest-950/[0.07]" },
  { card: "bg-nest-900 text-ivory", panel: "bg-ivory/10", number: "text-ivory/[0.05]" },
];

const stickyTop = 72;
const peek = 14;
const riseDistance = 140;
const shrinkPerCard = 0.04;
const stackingShare = 0.85;

const mock = "w-full max-w-[310px] rounded-2xl bg-white p-4 text-nest-900 shadow-[0_24px_50px_-20px_rgba(11,11,12,0.45)]";

/** Counts through an illustration's frames while its card is at the front and on screen. */
function useFrames(frames: number, milliseconds: number, active: boolean) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.5 });
  const reduce = useReducedMotion();
  const [frame, setFrame] = useState(0);
  const playing = active && inView && !reduce;

  useEffect(() => {
    if (!playing) return;
    const started = performance.now();
    const timer = setInterval(() => {
      setFrame(Math.floor((performance.now() - started) / milliseconds) % frames);
    }, milliseconds);
    return () => clearInterval(timer);
  }, [playing, frames, milliseconds]);

  return { ref, frame: reduce ? frames - 1 : playing ? frame : 0 };
}

/* ── Step 1: a short WhatsApp conversation ───────────────────── */
const chat = [
  { mine: true, text: "Hi, I'm a sole trader and my receipts are a mess 😅" },
  { mine: false, text: "No problem, that's what we're here for. Which software do you use?" },
  { mine: true, text: "Just spreadsheets at the moment." },
  { mine: false, text: "Great, let's book 15 minutes and map it out." },
];

function CallVisual({ active }: { active: boolean }) {
  const { ref, frame } = useFrames(chat.length + 3, 950, active);
  return (
    <div ref={ref} className={`${mock} space-y-2`}>
      <p className="flex items-center gap-2 text-[11px] font-semibold text-muted">
        <MessageCircle className="h-3.5 w-3.5 text-nest-700" aria-hidden /> LedgerNest · replies within 24h
      </p>
      {chat.map((m, i) => (
        <motion.p
          key={m.text}
          className={`max-w-[85%] rounded-2xl px-3 py-2 text-[12px] leading-snug ${
            m.mine ? "ml-auto rounded-tr-sm bg-nest-900 text-ivory" : "rounded-tl-sm bg-cream"
          }`}
          animate={i < frame ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
          transition={{ duration: 0.3 }}
        >
          {m.text}
        </motion.p>
      ))}
    </div>
  );
}

/* ── Step 2: scope checklist ticking off ─────────────────────── */
const scope = ["Monthly transaction volume", "VAT status & scheme", "Catch-up work needed", "Software & bank feeds"];

function ScopeVisual({ active }: { active: boolean }) {
  const { ref, frame } = useFrames(scope.length + 3, 800, active);
  return (
    <div ref={ref} className={mock}>
      <p className="text-[11px] font-semibold text-muted">Scope review</p>
      <ul className="mt-3 space-y-2.5">
        {scope.map((r, i) => {
          const done = i < frame;
          return (
            <li key={r} className="flex items-center gap-2.5 text-[12px]">
              <motion.span
                className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border"
                animate={
                  done
                    ? { backgroundColor: "var(--color-nest-900)", borderColor: "var(--color-nest-900)", scale: [1, 1.2, 1] }
                    : { backgroundColor: "#ffffff", borderColor: "rgba(21,21,23,0.2)", scale: 1 }
                }
                transition={{ duration: 0.35 }}
              >
                <Check className={`h-3 w-3 ${done ? "text-accent-light" : "text-transparent"}`} aria-hidden />
              </motion.span>
              <span className={done ? "text-nest-900" : "text-nest-900/45"}>{r}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* ── Step 3: a fixed-fee proposal writing itself ─────────────── */
const lines = [
  ["Monthly bookkeeping", "£189"],
  ["Quarterly MTD VAT", "£40"],
  ["50–150 transactions", "£45"],
];

function ProposalVisual({ active }: { active: boolean }) {
  const { ref, frame } = useFrames(lines.length + 4, 850, active);
  const shown = Math.min(frame, lines.length);
  const signed = frame > lines.length;
  return (
    <div ref={ref} className={`${mock} relative overflow-hidden`}>
      <p className="flex items-center gap-2 text-[11px] font-semibold text-muted">
        <FileText className="h-3.5 w-3.5 text-nest-700" aria-hidden /> Proposal · fixed monthly fee
      </p>
      <ul className="mt-3 space-y-1.5">
        {lines.map(([label, price], i) => (
          <motion.li
            key={label}
            className="flex justify-between rounded-lg bg-cream/70 px-3 py-2 text-[12px]"
            animate={i < shown ? { opacity: 1, x: 0 } : { opacity: 0, x: 20 }}
            transition={{ type: "spring", stiffness: 260, damping: 22 }}
          >
            <span>{label}</span>
            <span className="font-medium tabular-nums">{price}</span>
          </motion.li>
        ))}
      </ul>
      <div className="mt-3 flex items-end justify-between border-t border-nest-900/10 pt-3">
        <span className="text-[11px] text-muted">Per month, no surprises</span>
        <span className="font-display text-[1.3rem]">£{[0, 189, 229, 274][shown]}</span>
      </div>
      <motion.span
        className="absolute top-3 right-3 rotate-[-12deg] rounded-md border-2 border-accent-deep px-2 py-0.5 text-[10px] font-bold tracking-[0.18em] text-accent-deep uppercase"
        animate={signed ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 1.8 }}
        transition={{ type: "spring", stiffness: 400, damping: 18 }}
      >
        Agreed
      </motion.span>
    </div>
  );
}

/* ── Step 4: connections going live ───────────────────────────── */
const connections = [
  { label: "Bank feed", Icon: Landmark },
  { label: "Xero", Icon: Link2 },
  { label: "Dext receipts", Icon: ReceiptText },
  { label: "HMRC agent access", Icon: Check },
];

function OnboardVisual({ active }: { active: boolean }) {
  const { ref, frame } = useFrames(connections.length + 3, 800, active);
  return (
    <div ref={ref} className={mock}>
      <p className="text-[11px] font-semibold text-muted">Onboarding</p>
      <ul className="mt-3 grid grid-cols-2 gap-2">
        {connections.map(({ label, Icon }, i) => {
          const on = i < frame;
          return (
            <motion.li
              key={label}
              className="flex flex-col gap-2 rounded-xl border p-3 text-[11.5px]"
              animate={
                on
                  ? { borderColor: "var(--color-accent)", backgroundColor: "#f4f4f5" }
                  : { borderColor: "rgba(21,21,23,0.1)", backgroundColor: "#ffffff" }
              }
            >
              <Icon className={`h-4 w-4 ${on ? "text-accent-deep" : "text-nest-900/40"}`} aria-hidden />
              <span className="font-medium">{label}</span>
              <span className={`text-[10px] ${on ? "text-nest-700" : "text-nest-900/40"}`}>
                {on ? "● Connected" : "○ Waiting"}
              </span>
            </motion.li>
          );
        })}
      </ul>
    </div>
  );
}

const visuals = [CallVisual, ScopeVisual, ProposalVisual, OnboardVisual];
const steps = onboarding.map((s, i) => ({ ...s, Visual: visuals[i] }));

const segment = stackingShare / (steps.length - 1);

function StepCard({ index, progress, active }: { index: number; progress: MotionValue<number>; active: boolean }) {
  const { title, text, Visual } = steps[index];
  const colours = cardColours[index];
  const reduce = useReducedMotion();
  const riseStart = (index - 0.65) * segment;
  const riseEnd = index * segment;
  const solidAt = riseStart + (riseEnd - riseStart) * 0.15;
  const y = useTransform(progress, [riseStart, riseEnd], index === 0 ? [0, 0] : [riseDistance, 0]);
  const opacity = useTransform(progress, [riseStart, solidAt], index === 0 ? [1, 1] : [0, 1]);
  const scale = useTransform(
    progress,
    [index * segment, stackingShare + 0.001],
    [1, 1 - (steps.length - 1 - index) * shrinkPerCard],
  );

  return (
    <motion.article
      className={`absolute inset-x-0 grid h-[440px] origin-top content-start gap-3 overflow-hidden rounded-3xl p-5 shadow-[0_-8px_24px_rgba(11,11,12,0.12)] md:h-[400px] md:grid-cols-2 md:items-center md:gap-10 md:p-12 ${colours.card}`}
      style={{ top: index * peek, y: reduce ? 0 : y, opacity: reduce ? 1 : opacity, scale: reduce ? 1 : scale }}
    >
      <span
        className={`pointer-events-none absolute -top-6 left-2 font-display text-[8rem] leading-none transition-opacity duration-300 md:-top-12 md:text-[16rem] ${colours.number} ${
          active ? "opacity-100" : "opacity-0"
        }`}
        aria-hidden
      >
        {String(index + 1).padStart(2, "0")}
      </span>
      <div className="relative pt-7 md:pt-0">
        <p className="text-[0.75rem] font-semibold tracking-[0.2em] uppercase opacity-60">Step {String(index + 1).padStart(2, "0")}</p>
        <h3 className="display mt-2 text-[1.4rem] leading-snug md:mt-3 md:text-[2.2rem]">{title}</h3>
        <p className="mt-2 max-w-sm text-[0.95rem] leading-relaxed opacity-75 md:mt-4 md:text-[1rem]">{text}</p>
      </div>
      <div
        aria-hidden="true"
        className={`relative flex h-[175px] items-center justify-center overflow-hidden rounded-2xl p-3 md:h-[310px] md:rounded-3xl ${colours.panel}`}
      >
        {/* Scaled down on phones so the whole illustration fits the shorter panel. */}
        <div className="flex w-full scale-[0.78] justify-center md:scale-100">
          <Visual active={active} />
        </div>
      </div>
    </motion.article>
  );
}

/** The heading and the steps pin together; scrolling brings each card onto the pile. */
export function StepCards({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: [`start ${stickyTop}px`, "end end"] });
  const [front, setFront] = useState(0);

  useMotionValueEvent(scrollYProgress, "change", (value) => {
    const landed = steps.findLastIndex((_, i) => value >= (i - 0.15) * segment);
    setFront(Math.max(landed, 0));
  });

  return (
    <div ref={ref} style={{ height: `${steps.length * 80}vh` }}>
      <div className="sticky pt-6 pb-6 md:pt-14 md:pb-10" style={{ top: stickyTop }}>
        {children}
        <div className="relative mt-6 h-[484px] md:mt-12 md:h-[442px]">
          {steps.map((s, i) => (
            <StepCard key={s.title} index={i} progress={scrollYProgress} active={i === front} />
          ))}
        </div>
      </div>
    </div>
  );
}
