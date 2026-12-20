"use client";

import Image from "next/image";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";

/** A photo that drifts slower than the page as it scrolls past, inside a rounded frame. */
export function ParallaxImage({
  src,
  alt,
  className = "",
  sizes = "(min-width: 1024px) 50vw, 100vw",
  strength = 60,
}: {
  src: string;
  alt: string;
  className?: string;
  sizes?: string;
  strength?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [-strength, strength]);

  return (
    <div ref={ref} className={`relative overflow-hidden ${className}`}>
      {/* Overhangs the frame by exactly the drift, so the photo never shows an edge and isn't cropped more than it needs to be. */}
      <motion.div className="absolute inset-x-0" style={{ top: -strength, bottom: -strength, y: reduce ? 0 : y }}>
        <Image src={src} alt={alt} fill sizes={sizes} className="object-cover" />
      </motion.div>
    </div>
  );
}
