"use client";

import Image from "next/image";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";

/**
 * Two photos stacked like prints on a desk. As the pair scrolls up the screen the back photo fans out from
 * behind the front one, and a small note slides in on the other side.
 */
export function PhotoFan() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 90%", "center 45%"] });
  const backRotate = useTransform(scrollYProgress, [0, 1], [0, 7]);
  const backX = useTransform(scrollYProgress, [0, 1], ["-18%", "0%"]);
  const frontRotate = useTransform(scrollYProgress, [0, 1], [0, -2.5]);
  const noteX = useTransform(scrollYProgress, [0.3, 1], [-40, 0]);
  const noteOpacity = useTransform(scrollYProgress, [0.3, 0.8], [0, 1]);

  return (
    <div ref={ref} className="relative mt-9 sm:mt-14 pb-16 sm:pb-20">
      {/* Back print: charts on a desk. */}
      <motion.div
        className="absolute right-0 bottom-0 w-[46%] origin-bottom-left overflow-hidden rounded-2xl border-4 border-white shadow-[0_30px_60px_-30px_rgba(0,0,0,0.45)]"
        style={reduce ? { rotate: 7 } : { rotate: backRotate, x: backX }}
      >
        <div className="relative aspect-square">
          <Image src="/images/about-charts.jpg" alt="Charts and a tablet spread across a desk" fill sizes="(min-width: 1024px) 22vw, 45vw" className="object-cover" />
        </div>
      </motion.div>

      {/* Front print: the team. */}
      <motion.div
        className="relative w-[78%] origin-bottom-right overflow-hidden rounded-2xl border-4 border-white shadow-[0_40px_80px_-30px_rgba(0,0,0,0.5)]"
        style={reduce ? { rotate: -2.5 } : { rotate: frontRotate }}
      >
        <div className="relative aspect-[7/5]">
          <Image src="/images/about-team.jpg" alt="Two colleagues sharing a high five across a desk" fill sizes="(min-width: 1024px) 40vw, 80vw" className="object-cover" />
        </div>
      </motion.div>

      {/* A handwritten-style note pinned to the pile. */}
      <motion.p
        className="absolute bottom-4 left-4 rounded-xl bg-nest-900 px-4 py-3 font-display text-[0.95rem] text-ivory shadow-xl sm:left-8"
        style={reduce ? undefined : { x: noteX, opacity: noteOpacity }}
      >
        Clarity, <span className="text-accent-light">not complexity.</span>
      </motion.p>
    </div>
  );
}
