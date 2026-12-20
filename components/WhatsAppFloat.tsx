"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { MessageCircle } from "lucide-react";
import { whatsappLink } from "@/lib/site";

/** Appears once the visitor scrolls past the hero. */
export function WhatsAppFloat() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > window.innerHeight * 0.6);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <AnimatePresence>
      {show && (
        <motion.a
          href={whatsappLink()}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat with LedgerNest on WhatsApp"
          initial={{ opacity: 0, scale: 0.6, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.6, y: 20 }}
          transition={{ type: "spring", stiffness: 300, damping: 22 }}
          className="group fixed right-5 bottom-5 z-40 flex items-center gap-0 rounded-full bg-nest-900 p-4 text-accent-light shadow-[0_18px_40px_-12px_rgba(11,11,12,0.7)] ring-1 ring-accent/30 transition-all duration-500 ease-premium hover:gap-3 hover:pr-6 sm:right-8 sm:bottom-8"
        >
          <span className="absolute inset-0 -z-10 animate-ping rounded-full bg-accent/20 [animation-duration:2.6s]" aria-hidden />
          <MessageCircle className="h-6 w-6" aria-hidden />
          <span className="max-w-0 overflow-hidden text-[0.88rem] whitespace-nowrap text-ivory transition-all duration-500 ease-premium group-hover:max-w-[10rem]">
            Chat on WhatsApp
          </span>
        </motion.a>
      )}
    </AnimatePresence>
  );
}
