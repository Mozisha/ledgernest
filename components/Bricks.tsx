"use client";

import { useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";

/**
 * A shape made of bricks that drop in, bottom row first, with a small bounce as each lands; the same
 * motion as the stacking blocks behind the call-to-action.
 *
 * `pattern` is a list of rows, top to bottom. "." is empty; any other character is a brick, coloured
 * by `palette` (character -> class names). The parent sets the brick size with a CSS variable, e.g. [--cell:12px],
 * or a rectangle with --cell-w and --cell-h. With `bond`, rows alternate by half a brick, like a real wall.
 * With `scatter`, clicking knocks the bricks off and they stack up again.
 */
type Props = {
  pattern: string[];
  palette: Record<string, string>;
  /** How far above its spot each brick starts, in pixels. */
  drop?: number;
  /** Seconds between one brick and the next. */
  stagger?: number;
  delay?: number;
  scatter?: boolean;
  /** Offset every other row by half a brick (the bottom row stays put). */
  bond?: boolean;
  label?: string;
  className?: string;
};

type Brick = { row: number; col: number; char: string };

// A fixed scramble so neighbouring bricks don't land in a strict left-to-right sweep.
const scramble = (n: number) => {
  const x = Math.sin(n * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};

function layout(pattern: string[]) {
  const bricks: Brick[] = [];
  pattern.forEach((line, row) => [...line].forEach((char, col) => char !== "." && char !== " " && bricks.push({ row, col, char })));
  // Bottom rows first, so a brick always lands on the ones below it.
  return bricks.sort((a, b) => b.row - a.row || scramble(a.row * 31 + a.col) - scramble(b.row * 31 + b.col));
}

export function Bricks({ pattern, palette, drop = 160, stagger = 0.035, delay = 0, scatter = false, bond = false, label, className = "" }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const reduce = useReducedMotion();
  const [round, setRound] = useState(0);
  const [knocked, setKnocked] = useState(false);

  const bricks = layout(pattern);
  const rows = pattern.length;
  const cols = Math.max(...pattern.map((r) => r.length)) + (bond && rows > 1 ? 0.5 : 0);
  const shift = (row: number) => (bond && (rows - 1 - row) % 2 === 1 ? 0.5 : 0);
  const w = "var(--cell-w, var(--cell))";
  const h = "var(--cell-h, var(--cell))";

  const knock = () => {
    if (reduce || knocked) return;
    setKnocked(true);
    // Once they've fallen away, stack them up again from scratch.
    window.setTimeout(() => {
      setKnocked(false);
      setRound((r) => r + 1);
    }, 1300);
  };

  const shape = (
    <div
      key={round}
      className="relative"
      style={{ width: `calc(${w} * ${cols})`, height: `calc(${h} * ${rows})` }}
    >
      {bricks.map((b, i) => {
        const r = scramble(b.row * 17 + b.col * 7 + 1);
        const fallAway = { y: drop * 2.5 + r * 200, x: (r - 0.5) * 320, rotate: (r - 0.5) * 300, opacity: 0 };
        const landed = { y: [-drop, 0, -Math.min(6, drop / 20), 0], opacity: [0, 1, 1, 1] };
        return (
          <motion.span
            key={`${b.row}-${b.col}`}
            className={`absolute rounded-[3px] ${palette[b.char] ?? ""}`}
            style={{
              left: `calc(${w} * ${b.col + shift(b.row)})`,
              top: `calc(${h} * ${b.row})`,
              width: `calc(${w} - 2px)`,
              height: `calc(${h} - 2px)`,
            }}
            initial={reduce ? false : { y: -drop, opacity: 0 }}
            animate={reduce ? undefined : knocked ? fallAway : inView ? landed : undefined}
            transition={
              knocked
                ? { duration: 0.9, delay: r * 0.25, ease: [0.55, 0, 1, 0.45] }
                : { duration: 0.6, delay: delay + i * stagger, times: [0, 0.7, 0.85, 1], ease: ["easeIn", "easeOut", "easeIn"] }
            }
          />
        );
      })}
    </div>
  );

  return (
    <div ref={ref} className={className}>
      {scatter && !reduce ? (
        <button type="button" onClick={knock} aria-label={label ? `${label}. Click to knock the bricks over.` : "Knock the bricks over"} className="block cursor-pointer rounded-lg focus-visible:outline-2 focus-visible:outline-offset-8">
          {shape}
        </button>
      ) : (
        <div role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
          {shape}
        </div>
      )}
    </div>
  );
}
