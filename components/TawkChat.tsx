"use client";

import { useEffect } from "react";
import { site } from "@/lib/site";

declare global {
  interface Window {
    Tawk_API?: Record<string, unknown>;
    Tawk_LoadStart?: Date;
  }
}

// Set once the script has been requested, so it is never added twice (React runs effects twice in development).
let requested = false;

/**
 * The client's Tawk.to live chat, on every page. It sits in the root layout, so it loads once and stays put as
 * visitors move between pages. The script loads in idle time, so it never slows the first view down.
 */
export function TawkChat() {
  useEffect(() => {
    if (requested) return;
    requested = true;
    window.Tawk_API ??= {};
    window.Tawk_LoadStart = new Date();
    const start = () => {
      const s = document.createElement("script");
      s.id = "tawk-script";
      s.async = true;
      s.src = `https://embed.tawk.to/${site.chat.tawkPropertyId}/${site.chat.tawkWidgetId}`;
      s.charset = "UTF-8";
      s.setAttribute("crossorigin", "*");
      document.body.appendChild(s);
    };
    if ("requestIdleCallback" in window) window.requestIdleCallback(start, { timeout: 4000 });
    else setTimeout(start, 2000);
  }, []);

  return null;
}
