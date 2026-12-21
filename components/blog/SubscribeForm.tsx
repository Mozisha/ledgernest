"use client";

import { usePathname } from "next/navigation";
import { useId, useState } from "react";

type Variant = "light" | "dark";

export const SUBSCRIBED_KEY = "subscribed";

/**
 * Email input and a button. Posts to /api/subscribe (Mailchimp, single opt-in: added as subscribed, no confirmation email)
 * and shows the result in place, without leaving the page.
 */
export function SubscribeForm({
  variant = "light",
  placeholder = "Your email",
  source,
  onSuccess,
  autoFocus = false,
}: {
  variant?: Variant;
  placeholder?: string;
  /** Overrides the Mailchimp source tag (default: the page section). */
  source?: string;
  onSuccess?: () => void;
  autoFocus?: boolean;
}) {
  const id = useId();
  const pathname = usePathname();
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setStatus("sending");
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: form.get("email"),
          website: form.get("website"),
          source: source ?? (pathname === "/" ? "home" : pathname.split("/").filter(Boolean)[0] || ""),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { message?: string };
      if (!res.ok) throw new Error(data.message || "Something went wrong. Please try again.");
      setStatus("done");
      setMessage(data.message || "You're subscribed. Thank you for reading!");
      try {
        localStorage.setItem(SUBSCRIBED_KEY, "1"); // stops the end-of-blog pop-up
      } catch {}
      onSuccess?.();
    } catch (err) {
      setStatus("error");
      setMessage(err instanceof Error ? err.message : "Something went wrong.");
    }
  }

  const dark = variant === "dark";

  if (status === "done") {
    return (
      <p role="status" className={`m-0 max-w-[560px] text-xl ${dark ? "text-ivory" : "text-ink"}`}>
        {message}
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit} className="flex w-full max-w-[560px] flex-col gap-2">
      <div className="flex flex-wrap gap-3">
        <label className="sr-only" htmlFor={`${id}-email`}>
          Email address
        </label>
        <input
          autoFocus={autoFocus}
          id={`${id}-email`}
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder={placeholder}
          className={`min-h-[52px] flex-[1_1_240px] rounded-lg bg-white px-4 font-sans text-base text-ink placeholder:text-muted ${
            dark ? "border-0" : "border border-line"
          }`}
        />
        {/* Honeypot for bots; hidden from people and screen readers. */}
        <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
        <button
          type="submit"
          disabled={status === "sending"}
          className={`min-h-[52px] rounded-lg border-0 px-7 font-sans text-[15px] font-semibold disabled:opacity-70 max-[480px]:w-full ${
            dark ? "bg-nest-800 text-white transition-colors hover:bg-ivory hover:text-ink" : "bg-ink text-ivory"
          }`}
        >
          {status === "sending" ? "Sending…" : "Subscribe"}
        </button>
      </div>
      <p role="status" aria-live="polite" className={`m-0 font-sans text-sm ${dark ? "text-ivory/70" : "text-muted"}`}>
        {status === "error" ? message : ""}
      </p>
    </form>
  );
}
