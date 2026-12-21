"use client";

import { Mail, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { SUBSCRIBED_KEY, SubscribeForm } from "@/components/blog/SubscribeForm";

const DISMISSED_KEY = "subscribe-popup-dismissed";
const SNOOZE_DAYS = 14;

function shouldShow() {
  try {
    if (localStorage.getItem(SUBSCRIBED_KEY)) return false;
    const at = Number(localStorage.getItem(DISMISSED_KEY));
    return !at || Date.now() - at > SNOOZE_DAYS * 864e5;
  } catch {
    return true;
  }
}

/**
 * Invisible marker placed at the end of a blog's text. When a reader scrolls it
 * into view, a pop-up asks them to subscribe for new-blog emails.
 * Shown once per visit; never again after subscribing; snoozed 14 days after "Not now".
 */
export function SubscribePopup() {
  const marker = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const el = marker.current;
    const dlg = dialog.current;
    if (!el || !dlg || !shouldShow()) return;

    // Checked on scroll (not on load), so a short blog doesn't pop up the moment it opens.
    let frame = 0;
    const stop = () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("focusin", onFocus);
    };
    // Never interrupt someone who is typing (e.g. writing a comment).
    const typing = () => {
      const a = document.activeElement as HTMLElement | null;
      return !!a && (a.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName));
    };
    const check = () => {
      frame = 0;
      if (el.getBoundingClientRect().top > window.innerHeight * 0.85 || typing()) return;
      stop();
      if (shouldShow() && !dlg.open) dlg.showModal();
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };
    // Once a reader starts on the comments, don't pop up during this visit.
    const onFocus = (e: FocusEvent) => {
      if ((e.target as HTMLElement | null)?.closest?.("#comments")) stop();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("focusin", onFocus);
    return () => {
      stop();
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  const close = () => dialog.current?.close();

  const onClose = () => {
    if (!done) {
      try {
        localStorage.setItem(DISMISSED_KEY, String(Date.now()));
      } catch {}
    }
  };

  const onSuccess = () => {
    setDone(true);
    setTimeout(close, 2500);
  };

  return (
    <>
      <div ref={marker} aria-hidden="true" className="h-px" />
      <dialog
        ref={dialog}
        onClose={onClose}
        onClick={(e) => {
          if (e.target === e.currentTarget) close(); // click on the backdrop
        }}
        aria-labelledby="subscribe-popup-title"
        className="subscribe-popup m-auto w-[min(92vw,460px)] rounded-2xl border border-line bg-white p-0 text-ink shadow-[0_30px_80px_-20px_rgba(27,23,19,.45)] backdrop:bg-ink/40 backdrop:backdrop-blur-[2px]"
      >
        <div className="relative px-7 pb-7 pt-8">
          <button
            type="button"
            onClick={close}
            aria-label="Close"
            className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full text-muted transition-colors hover:bg-cream hover:text-ink"
          >
            <X size={18} aria-hidden="true" />
          </button>
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-cream text-nest-800">
            <Mail size={22} aria-hidden="true" />
          </div>
          <h2 id="subscribe-popup-title" className="m-0 font-display text-[22px] font-semibold leading-[1.15]">
            {done ? "You're in!" : "Found this useful?"}
          </h2>
          <p className="mb-5 mt-2 font-sans text-[15px] leading-[1.55] text-muted">
            {done
              ? "We'll email you whenever a new article is published."
              : "Get an email whenever we publish a new article on tax, VAT and small business finance. Free, and you can unsubscribe anytime."}
          </p>
          <SubscribeForm placeholder="Your email address" source="blog-end-popup" onSuccess={onSuccess} autoFocus />
          {!done ? (
            <button
              type="button"
              onClick={close}
              className="mt-3 min-h-10 rounded-lg px-1 font-sans text-sm font-medium text-muted underline-offset-4 hover:text-ink hover:underline"
            >
              Not now
            </button>
          ) : null}
        </div>
      </dialog>
    </>
  );
}
