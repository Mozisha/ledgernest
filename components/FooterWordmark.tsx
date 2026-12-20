"use client";

import { useEffect, useId, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";

/**
 * "LedgerNest" in outline, built from blocks that fall into place like entries stacking up in a ledger.
 * Once stacked, a click scatters the blocks away from that point and they file themselves back.
 * Adapted from the trivestack-website FooterWordmark.
 */

const width = 1000;
const height = 190;
const fontSize = 200;
const baseline = 160;
const inset = 6;

const columns = 14;
const rows = 5;
const staggerSeconds = 0.035;
const fallSeconds = 0.6;

type Cell = { column: number; row: number };

// Bottom row first so every block lands on something; the fixed scramble keeps the order stable.
const cells: Cell[] = Array.from({ length: rows }, (_, r) => rows - 1 - r).flatMap((row) =>
  Array.from({ length: columns }, (_, column) => ({ column, row })).sort(
    (a, b) => ((a.column * 5 + row * 3) % columns) - ((b.column * 5 + row * 3) % columns),
  ),
);

const cellWidth = width / columns;
const cellHeight = height / rows;

const blastOutSeconds = 0.5;
const blastHoldSeconds = 0.15;
const restackStaggerSeconds = 0.012;
const restackSeconds = 0.55;
const landingSeconds = 0.18;
const landingBounce = 4;
const lowestDrop = 15;

// Blocks show while flying, in accent and the theme colour, and fade as they land so the finished word has no seams.
const blockColours = ["var(--color-accent)", "var(--color-nest-600)", "var(--color-accent-light)"];
const blockOpacity = 0.6;
const blockFadeDistance = 60;

type Pose = { x: number; y: number; rotate: number };
const atRest: Pose = { x: 0, y: 0, rotate: 0 };

const scatter = (seed: number) => {
  const n = Math.sin(seed * 12.9898) * 43758.5453;
  return n - Math.floor(n);
};

const lerp = (from: number, to: number, amount: number) => from + (to - from) * amount;
const lerpPose = (from: Pose, to: Pose, amount: number): Pose => ({
  x: lerp(from.x, to.x, amount),
  y: lerp(from.y, to.y, amount),
  rotate: lerp(from.rotate, to.rotate, amount),
});

function blastTarget({ column, row }: Cell, i: number, clickX: number, clickY: number, reach: number): Pose {
  const offsetX = (column + 0.5) * cellWidth - clickX;
  const offsetY = (row + 0.5) * cellHeight - clickY;
  const angle = Math.atan2(offsetY, offsetX) + (scatter(i) - 0.5);
  const closeness = Math.max(0, 1 - Math.hypot(offsetX, offsetY) / width);
  const distance = reach * (0.45 + 0.55 * closeness) * (0.7 + 0.6 * scatter(i + 100));
  return {
    x: Math.cos(angle) * distance,
    y: Math.min(Math.sin(angle) * distance - reach * 0.35, lowestDrop),
    rotate: (scatter(i + 200) - 0.5) * 200,
  };
}

function blastPose(from: Pose, to: Pose, i: number, seconds: number): Pose | null {
  if (seconds < blastOutSeconds) return lerpPose(from, to, 1 - (1 - seconds / blastOutSeconds) ** 3);
  const restackAt = blastOutSeconds + blastHoldSeconds + i * restackStaggerSeconds;
  if (seconds < restackAt) return to;
  if (seconds < restackAt + restackSeconds) return lerpPose(to, atRest, ((seconds - restackAt) / restackSeconds) ** 2);
  const landed = (seconds - restackAt - restackSeconds) / landingSeconds;
  if (landed < 1) return { ...atRest, y: -landingBounce * Math.sin(Math.PI * landed) };
  return null;
}

function Word(props: React.SVGProps<SVGTextElement>) {
  return (
    <text
      x={inset}
      y={baseline}
      textLength={width - inset * 2}
      lengthAdjust="spacingAndGlyphs"
      fontSize={fontSize}
      fontWeight={700}
      vectorEffect="non-scaling-stroke"
      className="fill-nest-950 stroke-accent/70 font-display [paint-order:stroke] [stroke-width:1.5px]"
      {...props}
    >
      LedgerNest
    </text>
  );
}

function Pieces({ wordId, id }: { wordId: string; id: string }) {
  return (
    <defs>
      <Word id={wordId} />
      {cells.map(({ column, row }) => (
        <clipPath key={`${column}-${row}`} id={`${id}-${column}-${row}`}>
          <rect x={column * cellWidth} y={row * cellHeight} width={cellWidth} height={cellHeight} />
        </clipPath>
      ))}
    </defs>
  );
}

export function FooterWordmark() {
  const ref = useRef<SVGSVGElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.3 });
  const reduceMotion = useReducedMotion();
  const [stacked, setStacked] = useState(false);
  const [blasting, setBlasting] = useState(false);
  const id = useId().replace(/:/g, "");
  const wordId = `${id}-word`;

  const pieces = useRef<(SVGGElement | null)[]>([]);
  const poses = useRef<Pose[]>(cells.map(() => atRest));
  const blast = useRef<{ startedAt: number; from: Pose[]; to: Pose[] }>({ startedAt: 0, from: [], to: [] });

  // Moves the blocks directly each frame, because rotating a clipped block about its own centre needs the SVG attribute.
  useEffect(() => {
    if (!blasting) return;
    let frame = 0;
    const tick = (now: number) => {
      const { startedAt, from, to } = blast.current;
      const seconds = (now - startedAt) / 1000;
      let flying = false;
      cells.forEach(({ column, row }, i) => {
        const pose = blastPose(from[i], to[i], i, seconds);
        flying ||= pose !== null;
        const { x, y, rotate } = pose ?? atRest;
        poses.current[i] = pose ?? atRest;
        const piece = pieces.current[i];
        piece?.setAttribute(
          "transform",
          `translate(${x} ${y}) rotate(${rotate} ${(column + 0.5) * cellWidth} ${(row + 0.5) * cellHeight})`,
        );
        piece?.firstElementChild?.setAttribute(
          "opacity",
          String(blockOpacity * Math.min(Math.hypot(x, y) / blockFadeDistance, 1)),
        );
      });
      if (flying) frame = requestAnimationFrame(tick);
      else setBlasting(false);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [blasting]);

  const handleClick = (event: React.MouseEvent<SVGSVGElement>) => {
    const matrix = ref.current?.getScreenCTM();
    if (!matrix || !stacked || reduceMotion) return;
    const clickX = (event.clientX - matrix.e) / matrix.a;
    const clickY = (event.clientY - matrix.f) / matrix.d;
    const reach = Math.min(Math.max(window.innerWidth * 0.35, 220), 450) / matrix.a;
    blast.current = {
      startedAt: performance.now(),
      from: [...poses.current],
      to: cells.map((cell, i) => blastTarget(cell, i, clickX, clickY, reach)),
    };
    setBlasting(true);
  };

  return (
    <svg
      ref={ref}
      viewBox={`0 0 ${width} ${height}`}
      aria-hidden="true"
      onClick={handleClick}
      className={`block h-auto w-full overflow-visible ${stacked && !reduceMotion ? "cursor-pointer" : ""}`}
    >
      {/* Nothing renders until in view, so the server and browser always start out the same. */}
      {inView &&
        (blasting ? (
          <>
            <Pieces wordId={wordId} id={id} />
            {cells.map(({ column, row }, i) => (
              <g
                key={`${column}-${row}`}
                ref={(piece) => {
                  pieces.current[i] = piece;
                }}
              >
                <rect
                  x={column * cellWidth + 1}
                  y={row * cellHeight + 1}
                  width={cellWidth - 2}
                  height={cellHeight - 2}
                  rx={4}
                  opacity={0}
                  style={{ fill: blockColours[(column + row) % blockColours.length] }}
                />
                <use href={`#${wordId}`} clipPath={`url(#${id}-${column}-${row})`} />
              </g>
            ))}
          </>
        ) : stacked || reduceMotion ? (
          <Word />
        ) : (
          <>
            <Pieces wordId={wordId} id={id} />
            {cells.map(({ column, row }, i) => (
              <motion.g
                key={`${column}-${row}`}
                clipPath={`url(#${id}-${column}-${row})`}
                initial={{ y: -(row + 1) * cellHeight, opacity: 0 }}
                animate={{ y: [-(row + 1) * cellHeight, 0, -4, 0], opacity: [0, 1, 1, 1] }}
                transition={{
                  duration: fallSeconds,
                  delay: i * staggerSeconds,
                  times: [0, 0.7, 0.85, 1],
                  ease: ["easeIn", "easeOut", "easeIn"],
                }}
                onAnimationComplete={i === cells.length - 1 ? () => setStacked(true) : undefined}
              >
                <use href={`#${wordId}`} />
              </motion.g>
            ))}
          </>
        ))}
    </svg>
  );
}
