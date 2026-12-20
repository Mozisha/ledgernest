"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";

type Step = { title: string; text: string; time: string };

function Dot({ index, count, progress }: { index: number; count: number; progress: MotionValue<number> }) {
  const at = count === 1 ? 0 : index / (count - 1);
  const fill = useTransform(progress, [at - 0.05, at], [0, 1]);
  const scale = useTransform(progress, [at - 0.05, at, at + 0.05], [1, 1.25, 1]);
  return (
    <motion.span
      className="relative isolate z-10 flex h-12 w-12 items-center justify-center rounded-full border bg-white border-nest-900/15 font-display text-[1.05rem] text-nest-900"
      style={{ scale }}
    >
      {/* The accent fill fades in over the white dot as the line arrives. */}
      <motion.span className="absolute inset-0 -z-10 rounded-full bg-accent" style={{ opacity: fill }} aria-hidden />
      {index + 1}
    </motion.span>
  );
}

// How many bricks make up the rail, and how far each falls before it lands.
const brickCount = 40;
const brickDrop = 36;

/** One brick of the rail: it drops into place as the scroll reaches its spot. */
function RailBrick({ index, progress, vertical }: { index: number; progress: MotionValue<number>; vertical: boolean }) {
  const at = index / (brickCount - 1);
  const y = useTransform(progress, [at - 0.05, at, at + 0.012, at + 0.025], [-brickDrop, 0, -3, 0]);
  const opacity = useTransform(progress, [at - 0.05, at - 0.035], [0, 1]);
  const shade = index % 5 === 2 ? "bg-accent-deep" : index % 3 === 0 ? "bg-accent-light" : "bg-accent";
  return (
    <motion.span
      className={`${vertical ? "w-[10px] flex-1" : "h-[10px] flex-1"} rounded-[2px] ${shade}`}
      style={{ y, opacity }}
    />
  );
}

/** Steps along a line that draws itself as the section scrolls through the screen; each stop lights up as the line reaches it. */
export function ProcessTimeline({ steps, bricks = false }: { steps: Step[]; bricks?: boolean }) {
  const ref = useRef<HTMLOListElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "end 55%"] });
  const progress = useTransform(scrollYProgress, (v) => (reduce ? 1 : v));

  return (
    <ol ref={ref} className="relative grid gap-8 sm:gap-10 md:grid-cols-4 md:gap-6">
      {/* The rail: vertical on phones, horizontal from md up. */}
      <span className="absolute top-6 bottom-6 left-6 w-px bg-nest-900/10 md:top-6 md:right-[12.5%] md:bottom-auto md:left-[12.5%] md:h-px md:w-auto" aria-hidden />
      {bricks ? (
        <>
          {/* A rail of bricks that lay themselves down, one by one, as you scroll. */}
          <span className="absolute top-6 bottom-6 left-[19px] flex flex-col gap-[3px] md:hidden" aria-hidden>
            {Array.from({ length: brickCount }, (_, i) => (
              <RailBrick key={i} index={i} progress={progress} vertical />
            ))}
          </span>
          <span className="absolute top-[19px] right-[12.5%] left-[12.5%] hidden gap-[3px] md:flex" aria-hidden>
            {Array.from({ length: brickCount }, (_, i) => (
              <RailBrick key={i} index={i} progress={progress} vertical={false} />
            ))}
          </span>
        </>
      ) : (
        <>
          <motion.span
            className="absolute top-6 bottom-6 left-6 w-px origin-top bg-accent md:hidden"
            style={{ scaleY: progress }}
            aria-hidden
          />
          <motion.span
            className="absolute top-6 right-[12.5%] left-[12.5%] hidden h-px origin-left bg-accent md:block"
            style={{ scaleX: progress }}
            aria-hidden
          />
        </>
      )}
      {steps.map((s, i) => (
        <li key={s.title} className="relative flex gap-6 md:flex-col md:items-center md:gap-0 md:text-center">
          <Dot index={i} count={steps.length} progress={progress} />
          <div className="md:mt-7">
            <p className="text-[0.72rem] font-semibold tracking-[0.18em] text-accent-deep uppercase">{s.time}</p>
            <h3 className="display mt-2 text-[1.35rem] text-nest-900">{s.title}</h3>
            <p className="mt-2 text-[0.95rem] leading-relaxed text-muted md:mx-auto md:max-w-[15rem]">{s.text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
