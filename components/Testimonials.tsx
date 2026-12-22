"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

/** Client reviews, as sent by LedgerNest. Shown with the businesses' permission. */
const testimonials: { quote: string; name?: string; business: string; logo?: string; logoBg?: string }[] = [
  {
    quote:
      "Professional, personalised accounting solutions. Their support has been a vital part of our continued growth and success.",
    name: "Gladys Williams",
    business: "Founder, Nessa Cleaning Services",
    logo: "/images/client-nessa.jpg",
    logoBg: "bg-white",
  },
  {
    quote:
      "LedgerNest has made the money side of running my business much less stressful. Things are explained clearly, and I never feel silly for asking a question.",
    business: "RR Hair",
    logo: "/images/client-rr-hair.jpg",
    logoBg: "bg-[#f0d1d7]",
  },
  {
    quote:
      "Working with LedgerNest means I can focus on my clients instead of worrying about paperwork. The support is friendly, clear and professional.",
    business: "Blancarauk Aesthetics Studio",
    logo: "/images/client-blancarauk.jpg",
    logoBg: "bg-white",
  },
  {
    quote:
      "LedgerNest helped me feel more organised and confident about my figures and tax. It’s like having someone in your corner who actually cares.",
    business: "Rawr Cosmetics",
    logo: "/images/client-rawr-cosmetics.jpg",
    logoBg: "bg-[#f5f5f5]",
  },
  {
    quote:
      "LedgerNest has taken the guesswork out of our bookkeeping and tax filing. They’re approachable, explain what’s needed in plain English, and help us stay on top of things.",
    business: "Pure Revitalize Ltd",
  },
];

/** How long each review stays before the next one slides in. */
const INTERVAL_MS = 7000;

function initials(name: string) {
  return name
    .replace(/\b(Ltd|Limited)\b/gi, "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
}

export function Testimonials() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = testimonials.length;

  const go = useCallback((i: number) => setIndex(((i % count) + count) % count), [count]);

  // Moves on by itself, unless the visitor is hovering, focused inside it, or has asked for less motion.
  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setTimeout(() => go(index + 1), INTERVAL_MS);
    return () => window.clearTimeout(t);
  }, [index, paused, go]);

  const arrow =
    "hidden h-11 w-11 flex-none items-center justify-center rounded-full border border-line bg-white text-nest-900 shadow-sm transition hover:border-nest-900 hover:bg-nest-900 hover:text-ivory sm:flex";

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="What our clients say"
      className="mx-auto max-w-5xl"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="flex items-center gap-4 sm:gap-8">
        <button type="button" className={arrow} onClick={() => go(index - 1)} aria-label="Previous review">
          <ChevronLeft size={18} aria-hidden />
        </button>

        <div className="flex-1 overflow-hidden">
          <div
            className="flex items-center transition-transform duration-700 ease-premium motion-reduce:transition-none"
            style={{ transform: `translateX(-${index * 100}%)` }}
          >
            {testimonials.map((t, i) => (
              <figure
                key={t.business}
                role="group"
                aria-roledescription="slide"
                aria-label={`${i + 1} of ${count}`}
                aria-hidden={i !== index}
                className="w-full flex-none px-1 text-center"
              >
                <blockquote className="display text-[1.3rem] leading-snug text-nest-900 sm:text-[2rem]">
                  &ldquo;{t.quote}&rdquo;
                </blockquote>
                <figcaption className="mt-8 flex items-center justify-center gap-3.5 text-left">
                  {t.logo ? (
                    <span
                      className={`relative h-12 w-12 shrink-0 overflow-hidden rounded-full border border-line ${t.logoBg ?? ""}`}
                    >
                      <Image src={t.logo} alt="" fill sizes="48px" className="object-contain p-1" />
                    </span>
                  ) : (
                    <span
                      aria-hidden
                      className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-nest-900 text-[0.85rem] font-semibold tracking-wide text-ivory"
                    >
                      {initials(t.business)}
                    </span>
                  )}
                  <span>
                    {t.name ? <span className="block text-[1rem] text-nest-900">{t.name}</span> : null}
                    <span className={t.name ? "block text-[0.9rem] text-muted" : "block text-[1rem] text-nest-900"}>
                      {t.business}
                    </span>
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>

        <button type="button" className={arrow} onClick={() => go(index + 1)} aria-label="Next review">
          <ChevronRight size={18} aria-hidden />
        </button>
      </div>

      <div className="mt-10 flex justify-center gap-2.5">
        {testimonials.map((t, i) => (
          <button
            key={t.business}
            type="button"
            onClick={() => go(i)}
            aria-label={`Show review ${i + 1} of ${count}`}
            aria-current={i === index ? "true" : undefined}
            className={`h-2.5 rounded-full transition-all ${i === index ? "w-7 bg-nest-800" : "w-2.5 bg-line hover:bg-outline"}`}
          />
        ))}
      </div>
    </div>
  );
}
