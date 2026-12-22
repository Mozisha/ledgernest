"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { SubscribeForm } from "./blog/SubscribeForm";
import { buttonClass } from "./Button";
import { selfAssessment } from "@/lib/self-assessment";

/** Name and email for the free checklist (added to Mailchimp, tagged sa-checklist), then a link to open it. */
export function ChecklistSignup() {
  const [done, setDone] = useState(false);

  if (done) {
    return (
      <div role="status">
        <p className="display text-[1.4rem] text-nest-900">Thank you. Your checklist is ready.</p>
        <p className="mt-2 text-muted">Open it now, then print it or save it as a PDF.</p>
        <Link href={`${selfAssessment.checklistPath}/list`} className={buttonClass("dark", "mt-6")}>
          Open the checklist <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </div>
    );
  }

  return (
    <>
      <SubscribeForm withName source="sa-checklist" submitLabel="Get the checklist" onSuccess={() => setDone(true)} />
      <p className="mt-3 text-[0.85rem] leading-relaxed text-muted">
        By getting the checklist you agree to receive LedgerNest&rsquo;s occasional newsletter and deadline reminders.
        You can unsubscribe at any time. See our{" "}
        <Link href="/privacy" className="underline underline-offset-4">
          privacy policy
        </Link>
        .
      </p>
    </>
  );
}
