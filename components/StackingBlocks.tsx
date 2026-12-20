"use client";

import { useRef } from "react";
import { motion, useInView, useReducedMotion, type Easing } from "framer-motion";

/**
 * Translucent blocks, like ledger entries, that drop in and stack up along both sides of a panel,
 * some wobbling as they land, then fade and loop. Decorative only.
 * Adapted from the trivestack-website and consultancy-website StackingBlocks.
 *
 * The parent sets the block size with a CSS variable, e.g. [--block:44px].
 */

// Column heights from the panel edge inward. They shrink toward the middle to keep the text clear.
const columnHeights = [7, 6, 5, 4, 2, 1];
// The innermost column only fits beside the text on large screens.
const desktopOnlyColumn = columnHeights.length - 1;

const colours = ["bg-ivory/12", "bg-accent/35", "bg-ivory/5", "bg-accent-light/25", "bg-nest-600/40"];

const loopSeconds = 14;
const staggerSeconds = 0.2;
const fallSeconds = 0.8;
const fallDistance = 700;
const wobbleSeconds = 1.1;
const leanDegrees = 16;

type Side = "left" | "right";
type Block = { side: Side; col: number; row: number };

// Bottom rows first so a block always lands on something; the fixed scramble keeps server and client in sync.
const blocks: Block[] = (["left", "right"] as const)
  .flatMap((side) => columnHeights.flatMap((height, col) => Array.from({ length: height }, (_, row) => ({ side, col, row }))))
  .sort((a, b) => {
    const order = (x: Block) => (x.col * 7 + x.row * 3 + (x.side === "left" ? 0 : 5)) % 11;
    return a.row - b.row || order(a) - order(b);
  });

// Some blocks wobble, but only if nothing lands on top of them mid-wobble.
function wobbles({ side, col, row }: Block, index: number) {
  if ((col * 2 + row * 5 + (side === "left" ? 0 : 1)) % 3 !== 0) return false;
  const above = blocks.findIndex((b) => b.side === side && b.col === col && b.row === row + 1);
  return above === -1 || (above - index) * staggerSeconds >= wobbleSeconds;
}

function fallAnimation(index: number, wobble: boolean, side: Side) {
  const start = (index * staggerSeconds) / loopSeconds;
  const land = start + fallSeconds / loopSeconds;
  const bounce = land + 0.012;
  const settle = bounce + 0.012;
  const step = wobbleSeconds / loopSeconds / 6;
  // Leans toward the middle, pivoting on its inner bottom corner.
  const lean = side === "left" ? leanDegrees : -leanDegrees;

  return {
    animate: {
      y: [-fallDistance, -fallDistance, 0, wobble ? 0 : -6, 0, 0, 0, 0],
      opacity: [0, 1, 1, 1, 1, 1, 0, 0],
      ...(wobble && { rotate: [0, 0, lean, lean * 0.6, lean, lean * 0.6, -lean * 0.2, 0, 0] }),
    },
    transition: {
      duration: loopSeconds,
      repeat: Infinity,
      times: [0, start, land, bounce, settle, 0.93, 0.98, 1],
      ease: ["linear", "easeIn", "easeOut", "easeIn", "linear", "linear", "linear"] as Easing[],
      rotate: {
        duration: loopSeconds,
        repeat: Infinity,
        times: [0, land, land + step * 2, land + step * 2.6, land + step * 3.2, land + step * 3.8, land + step * 5, land + step * 6, 1],
        ease: "easeInOut" as Easing,
      },
    },
  };
}

export function StackingBlocks() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.2 });
  const reduce = useReducedMotion();

  return (
    <div ref={ref} className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {blocks.map((block, i) => {
        const { side, col, row } = block;
        const fall = fallAnimation(i, wobbles(block, i), side);
        return (
          <motion.span
            key={`${side}-${col}-${row}`}
            className={`absolute rounded-[5px] ${colours[(col * 2 + row) % colours.length]} ${
              col === desktopOnlyColumn ? "hidden lg:block" : ""
            }`}
            style={{
              width: "calc(var(--block) - 3px)",
              height: "calc(var(--block) - 3px)",
              bottom: `calc(var(--block) * ${row})`,
              [side]: `calc(var(--block) * ${col})`,
              originX: side === "left" ? 1 : 0,
              originY: 1,
            }}
            initial={{ opacity: 0, y: 0, rotate: 0 }}
            animate={reduce ? { opacity: 1, y: 0, rotate: 0 } : inView ? fall.animate : { opacity: 0, y: 0, rotate: 0 }}
            transition={reduce || !inView ? { duration: 0 } : fall.transition}
          />
        );
      })}
    </div>
  );
}
