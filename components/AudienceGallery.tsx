"use client";

import Image from "next/image";
import { useRef, useSyncExternalStore } from "react";
import { motion, useInView, useReducedMotion, useScroll, useTransform } from "framer-motion";

const audiences = [
  {
    src: "/images/who-hospitality.jpg",
    alt: "Café owner taking a card payment from a customer at the counter",
    title: "Cafés & hospitality",
    text: "Daily takings, tips and suppliers, reconciled.",
    drift: 30,
  },
  {
    src: "/images/who-retail.jpg",
    alt: "Shop owner smiling as she takes a payment on a tablet till",
    title: "Shops & online sellers",
    text: "Card readers, marketplaces and VAT across borders.",
    drift: 70,
  },
  {
    src: "/images/who-freelancers.jpg",
    alt: "Freelance consultant holding a laptop in a bright workspace",
    title: "Freelancers & consultants",
    text: "Invoices, expenses and Self Assessment, sorted.",
    drift: 45,
  },
];

// The cards only drift where they sit side by side; stacked on phones they'd bump into each other.
const wideQuery = "(min-width: 768px)";
const subscribe = (onChange: () => void) => {
  const mq = window.matchMedia(wideQuery);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
};
const useWide = () => useSyncExternalStore(subscribe, () => window.matchMedia(wideQuery).matches, () => false);

/** One tall photo card: it wipes open from the bottom when it scrolls into view, then drifts at its own pace. */
function AudienceCard({ audience, index }: { audience: (typeof audiences)[number]; index: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const wide = useWide();
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [audience.drift, -audience.drift]);

  return (
    <motion.figure ref={ref} style={{ y: reduce || !wide ? 0 : y }} className={index === 1 ? "md:mt-20" : index === 2 ? "md:mt-8" : ""}>
      <motion.div
        className="group relative aspect-[4/3] overflow-hidden rounded-3xl bg-cream md:aspect-[3/4]"
        initial={reduce ? false : { clipPath: "inset(100% 0% 0% 0% round 24px)" }}
        animate={reduce ? undefined : inView ? { clipPath: "inset(0% 0% 0% 0% round 24px)" } : undefined}
        transition={{ duration: 1.1, delay: index * 0.15, ease: [0.22, 1, 0.36, 1] }}
      >
        <motion.div
          className="absolute inset-0"
          initial={reduce ? false : { scale: 1.25 }}
          animate={reduce ? undefined : inView ? { scale: 1 } : undefined}
          transition={{ duration: 1.6, delay: index * 0.15, ease: [0.22, 1, 0.36, 1] }}
        >
          <Image
            src={audience.src}
            alt={audience.alt}
            fill
            sizes="(min-width: 768px) 33vw, 100vw"
            className="object-cover transition-transform duration-[1.2s] ease-premium group-hover:scale-105"
          />
        </motion.div>
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-nest-950/70 to-transparent" aria-hidden />
        <figcaption className="absolute inset-x-4 bottom-4 rounded-2xl border border-white/15 bg-white/10 p-4 text-ivory backdrop-blur-md">
          <span className="block font-display text-[1.05rem] font-semibold">{audience.title}</span>
          <span className="mt-1 block text-[0.85rem] leading-snug text-ivory/80">{audience.text}</span>
        </figcaption>
      </motion.div>
    </motion.figure>
  );
}

/** Three photo cards of the businesses LedgerNest works with, at staggered heights. */
export function AudienceGallery() {
  return (
    <div className="grid gap-6 md:grid-cols-3 md:gap-8">
      {audiences.map((a, i) => (
        <AudienceCard key={a.title} audience={a} index={i} />
      ))}
    </div>
  );
}
