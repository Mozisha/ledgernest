"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { site } from "@/lib/site";
import { markTawkReady } from "./tawk";

/** Where the chat bubble shows. */
const PAGES_WITH_CHAT = ["/"];
/** Where Tawk.to loads: the chat pages, plus the contact page (bubble hidden) so form enquiries can be saved in it. */
const PAGES_WITH_TAWK = [...PAGES_WITH_CHAT, "/contact"];

// Set once the script has been requested, so it is never added twice (React runs effects twice in development).
let requested = false;

/**
 * The client's Tawk.to live chat, shown on the home page only. The script loads the first time a visitor reaches
 * the home page or the contact page (in idle time, so it never slows the page down); on every other page the
 * bubble is hidden. On the contact page it stays hidden but saves form enquiries to Tawk.to's Contacts.
 */
export function TawkChat() {
  const pathname = usePathname();
  const wanted = PAGES_WITH_CHAT.includes(pathname);
  const load = PAGES_WITH_TAWK.includes(pathname);

  useEffect(() => {
    const api = (window.Tawk_API ??= {});
    if (requested) {
      if (wanted) api.showWidget?.();
      else api.hideWidget?.();
      return;
    }
    if (!load) return;

    requested = true;
    window.Tawk_LoadStart = new Date();
    api.onLoad = () => {
      if (!PAGES_WITH_CHAT.includes(window.location.pathname)) window.Tawk_API?.hideWidget?.();
      markTawkReady();
    };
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
  }, [wanted, load]);

  return null;
}
