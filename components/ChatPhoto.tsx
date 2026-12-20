"use client";

import Image from "next/image";
import { useRef } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { Clock } from "lucide-react";

const bubble = { hidden: { opacity: 0, y: 14, scale: 0.92 }, shown: { opacity: 1, y: 0, scale: 1 } };

/**
 * A photo of someone messaging from their laptop and phone, with an example chat that plays out over it:
 * a question, the typing dots, then LedgerNest's reply. Illustrates the "replies within 24 hours" promise.
 */
export function ChatPhoto() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const state = reduce || inView ? "shown" : "hidden";

  return (
    <div ref={ref} className="overflow-hidden rounded-[20px] bg-cream text-nest-900">
      <div className="relative aspect-[6/5]">
        <Image src="/images/contact-phone.jpg" alt="Someone sending a message on their phone beside a laptop" fill sizes="(min-width: 1024px) 30vw, 100vw" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-nest-950/55 via-nest-950/10 to-transparent" aria-hidden />

        {/* Example conversation: decorative, so screen readers skip it. */}
        <div className="absolute inset-x-4 top-4 flex flex-col gap-2 text-[0.82rem] leading-snug" aria-hidden>
          <motion.p
            variants={bubble}
            initial={reduce ? false : "hidden"}
            animate={state}
            transition={{ duration: 0.45, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-[78%] self-end rounded-2xl rounded-br-md bg-white px-3.5 py-2.5 text-nest-900 shadow-lg"
          >
            Hi! Could you help me register for VAT?
          </motion.p>
          {!reduce && (
            <motion.span
              initial={{ opacity: 0 }}
              animate={inView ? { opacity: [0, 1, 1, 0] } : undefined}
              transition={{ duration: 1.6, delay: 1.1, times: [0, 0.15, 0.85, 1] }}
              className="flex w-fit gap-1 self-start rounded-2xl rounded-bl-md bg-nest-900/90 px-3.5 py-3"
            >
              {[0, 1, 2].map((d) => (
                <motion.span
                  key={d}
                  className="h-1.5 w-1.5 rounded-full bg-ivory/80"
                  animate={inView ? { y: [0, -3, 0] } : undefined}
                  transition={{ duration: 0.6, repeat: 2, delay: 1.2 + d * 0.15 }}
                />
              ))}
            </motion.span>
          )}
          <motion.p
            variants={bubble}
            initial={reduce ? false : "hidden"}
            animate={state}
            transition={{ duration: 0.45, delay: reduce ? 0 : 2.7, ease: [0.22, 1, 0.36, 1] }}
            className={`max-w-[82%] self-start rounded-2xl rounded-bl-md bg-accent px-3.5 py-2.5 text-nest-950 shadow-lg ${reduce ? "" : "-mt-[38px]"}`}
          >
            Of course. Let&rsquo;s book a free 15-minute call and get it sorted this week.
          </motion.p>
        </div>
      </div>
      <div className="p-8">
        <Clock className="h-6 w-6 text-accent-deep" strokeWidth={1.5} aria-hidden />
        <p className="display mt-5 text-[1.5rem]">Replies within 24 hours</p>
        <p className="mt-2 text-[0.95rem] leading-relaxed text-muted">Real people, one-to-one. No call centres, and no ticket numbers.</p>
      </div>
    </div>
  );
}
