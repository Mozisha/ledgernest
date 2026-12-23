"use client";

import Link from "next/link";
import { useState } from "react";
import { BellRing } from "lucide-react";
import { SubscribeForm } from "./blog/SubscribeForm";

/**
 * Name and email for email reminders. Adds the visitor to Mailchimp with a tag (from `source`) saying what to remind
 * them about, so LedgerNest can send each group its reminders. Nothing is stored on the website.
 */
export function ReminderSignup({ source, title, text }: { source: string; title: string; text: string }) {
  const [done, setDone] = useState(false);
  return (
    <div className="rounded-3xl bg-nest-950 p-7 text-ivory sm:p-9">
      <BellRing className="h-6 w-6 text-accent-light" aria-hidden />
      <h3 className="display mt-4 text-[1.35rem]">{title}</h3>
      {done ? (
        <p role="status" className="mt-3 text-ivory/80">
          You&rsquo;re signed up. We&rsquo;ll email you before your key dates.
        </p>
      ) : (
        <>
          <p className="mt-2 mb-6 text-ivory/70">{text}</p>
          <SubscribeForm variant="dark" withName source={source} submitLabel="Email me reminders" onSuccess={() => setDone(true)} />
          <p className="mt-3 text-[0.82rem] leading-relaxed text-ivory/55">
            By signing up you agree to receive reminders and LedgerNest&rsquo;s occasional newsletter. Unsubscribe at any
            time. See our{" "}
            <Link href="/privacy" className="underline underline-offset-4">
              privacy policy
            </Link>
            .
          </p>
        </>
      )}
    </div>
  );
}
