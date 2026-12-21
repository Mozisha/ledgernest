"use client";

import Image from "next/image";
import { Mail, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  markPopupShown,
  POPUP_DISMISSED_KEY,
  popupAllowed,
  SubscribeForm,
} from "@/components/blog/SubscribeForm";

/**
 * How long a visitor is on the site before the pop-up opens: a few seconds on the home page, longer elsewhere.
 * Scrolling half-way down or heading for the top bar can open it sooner, but not before EARLIEST_MS.
 */
const HOME_AFTER_MS = 5_000;
const AFTER_MS = 25_000;
const EARLIEST_MS = 5_000;
const SCROLL_SHARE = 0.5;

/**
 * Pages where the pop-up stays away: the admin, the booking page (visitors there are already getting in touch),
 * the subscribe thank-you page, and blog articles, which have their own pop-up at the end of the text.
 */
function excluded(path: string) {
  if (path === "/admin" || path.startsWith("/admin/")) return true;
  if (path.startsWith("/contact") || path === "/blog/thank-you") return true;
  return /^\/blog\/(?!topics\/|tags\/|feed\.xml)[^/]+\/?$/.test(path);
}

// Never interrupt someone who is typing.
function typing() {
  const a = document.activeElement as HTMLElement | null;
  return !!a && (a.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName));
}

/**
 * Site-wide newsletter sign-up pop-up. Opens once per visit: about 5 seconds after arriving on the home page
 * (25 seconds elsewhere), half-way down a page,
 * or when the pointer heads for the browser's top bar (desktop). Never again after subscribing, and not for
 * 14 days after "Not now". Sign-ups go to Mailchimp through /api/subscribe, tagged "popup".
 */
export function NewsletterPopup() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const dlg = dialog.current;
    if (!dlg || !popupAllowed()) return;
    const start = Date.now();
    let timer = 0;

    const stop = () => {
      window.clearInterval(timer);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("mouseout", onLeave);
    };
    const tryOpen = () => {
      if (dlg.open || excluded(location.pathname) || typing() || document.querySelector("dialog[open]")) return;
      stop();
      if (!popupAllowed()) return;
      markPopupShown();
      dlg.showModal();
    };
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (Date.now() - start > EARLIEST_MS && max > 0 && window.scrollY / max >= SCROLL_SHARE) tryOpen();
    };
    // Exit intent: the pointer leaves the page through the top edge.
    const onLeave = (e: MouseEvent) => {
      if (!e.relatedTarget && e.clientY <= 0 && Date.now() - start > EARLIEST_MS) tryOpen();
    };

    // Checked every second, so a visitor on an excluded page gets it later, on another page.
    timer = window.setInterval(() => {
      const wait = location.pathname === "/" ? HOME_AFTER_MS : AFTER_MS;
      if (Date.now() - start > wait) tryOpen();
    }, 1000);
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("mouseout", onLeave);
    return stop;
  }, []);

  const close = () => dialog.current?.close();

  const onClose = () => {
    if (!done) {
      try {
        localStorage.setItem(POPUP_DISMISSED_KEY, String(Date.now()));
      } catch {}
    }
  };

  const onSuccess = () => {
    setDone(true);
    setTimeout(close, 3000);
  };

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) close(); // click on the backdrop
      }}
      aria-labelledby="newsletter-popup-title"
      className="subscribe-popup m-auto w-[min(94vw,760px)] overflow-hidden rounded-3xl bg-white p-0 text-ink shadow-[0_40px_100px_-30px_rgba(0,0,0,0.55)] backdrop:bg-nest-950/55 backdrop:backdrop-blur-[3px]"
    >
      <div className="grid md:grid-cols-[0.9fr_1.1fr]">
        {/* Picture panel (wider screens only) */}
        <div className="relative hidden min-h-full bg-nest-950 md:block">
          <Image src="/images/about-charts.jpg" alt="" fill sizes="340px" className="object-cover opacity-60" />
          <div className="absolute inset-0 bg-gradient-to-t from-nest-950 via-nest-950/40 to-transparent" />
          <p className="absolute inset-x-7 bottom-7 font-display text-[1.35rem] leading-snug text-ivory">
            Tax deadlines, rule changes and practical tips, <em className="text-sheen">in your inbox.</em>
          </p>
        </div>

        <div className="relative px-7 pb-7 pt-9 sm:px-9 sm:pb-9 sm:pt-11">
          <button
            type="button"
            onClick={close}
            aria-label="Close"
            className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full text-muted transition-colors hover:bg-cream hover:text-ink"
          >
            <X size={18} aria-hidden="true" />
          </button>
          <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-cream text-nest-800">
            <Mail size={22} aria-hidden="true" />
          </div>
          <h2 id="newsletter-popup-title" className="display m-0 text-[1.6rem] leading-[1.15] text-nest-900 sm:text-[1.9rem]">
            {done ? "You're on the list." : "Stay ahead of tax deadlines."}
          </h2>
          <p className="mb-6 mt-3 text-[0.98rem] leading-relaxed text-muted">
            {done
              ? "Thanks for signing up. Look out for our next update."
              : "Join our newsletter for deadline reminders, rule changes and practical tips for small businesses in the UK & Ireland."}
          </p>
          <SubscribeForm placeholder="Your email address" source="popup" onSuccess={onSuccess} withName />
          {!done ? (
            <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
              <p className="m-0 text-[0.8rem] text-muted">Free. No spam. Unsubscribe anytime.</p>
              <button
                type="button"
                onClick={close}
                className="min-h-10 rounded-lg px-1 text-sm font-medium text-muted underline-offset-4 hover:text-ink hover:underline"
              >
                Not now
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </dialog>
  );
}
