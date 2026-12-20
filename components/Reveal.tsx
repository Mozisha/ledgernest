"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useInView, type Variants } from "framer-motion";

const ease = [0.22, 1, 0.36, 1] as const;

/**
 * Content stays visible until the page is interactive, so a slow or failed
 * script never hides it. Only what is still below the screen at that point
 * waits to animate in, and it is hidden while out of sight.
 */
export function useReveal<T extends Element>() {
  const ref = useRef<T>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const [waiting, setWaiting] = useState(false);

  useEffect(() => {
    const top = ref.current?.getBoundingClientRect().top ?? 0;
    if (top > window.innerHeight - 60) setWaiting(true);
  }, []);

  return { ref, hidden: waiting && !inView };
}

type Tag = "div" | "li" | "ul" | "ol" | "article" | "section";

/** Fade-and-rise as content scrolls into view. */
export function Reveal({
  children,
  delay = 0,
  y = 24,
  className,
  as = "div",
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  as?: Tag;
}) {
  const { ref, hidden } = useReveal<HTMLElement>();
  const Comp = motion[as] as typeof motion.div;
  return (
    <Comp
      ref={ref as React.Ref<HTMLDivElement>}
      className={className}
      initial={false}
      animate={hidden ? { opacity: 0, y } : { opacity: 1, y: 0 }}
      transition={hidden ? { duration: 0 } : { duration: 0.8, delay, ease }}
    >
      {children}
    </Comp>
  );
}

/** A list whose RevealItem children cascade in one after another. */
export function RevealGroup({
  children,
  className,
  stagger = 0.08,
  as = "div",
}: {
  children: ReactNode;
  className?: string;
  stagger?: number;
  as?: Tag;
}) {
  const { ref, hidden } = useReveal<HTMLElement>();
  const Comp = motion[as] as typeof motion.div;
  return (
    <Comp
      ref={ref as React.Ref<HTMLDivElement>}
      className={className}
      initial={false}
      animate={hidden ? "hidden" : "show"}
      variants={{ hidden: {}, show: { transition: { staggerChildren: stagger } } }}
    >
      {children}
    </Comp>
  );
}

const item = (y: number): Variants => ({
  hidden: { opacity: 0, y, transition: { duration: 0 } },
  show: { opacity: 1, y: 0, transition: { duration: 0.65, ease } },
});

export function RevealItem({
  children,
  className,
  y = 20,
  as = "div",
}: {
  children: ReactNode;
  className?: string;
  y?: number;
  as?: Tag;
}) {
  const Comp = motion[as] as typeof motion.div;
  return (
    <Comp className={className} variants={item(y)}>
      {children}
    </Comp>
  );
}
