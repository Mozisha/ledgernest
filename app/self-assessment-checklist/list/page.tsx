import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { PrintButton } from "@/components/PrintButton";
import { buttonClass } from "@/components/Button";
import { selfAssessment } from "@/lib/self-assessment";
import { checklist } from "@/lib/sa-checklist";
import { site } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Self Assessment Document Checklist",
  description: `The documents to gather for your ${selfAssessment.taxYear} Self Assessment tax return.`,
  path: `${selfAssessment.checklistPath}/list`,
  noindex: true,
});

export default function ChecklistListPage() {
  return (
    <section className="pt-36 pb-20 sm:pt-44 print:pt-0 print:pb-0">
      <div className="container-x max-w-3xl">
        <p className="text-[0.85rem] tracking-[0.18em] text-muted uppercase">LedgerNest · {selfAssessment.taxYear} tax year</p>
        <h1 className="display mt-3 text-[2rem] leading-tight text-nest-900 sm:text-[2.6rem]">
          Self Assessment document checklist
        </h1>
        <p className="mt-4 text-muted">
          Online returns and any tax owed are due by <strong className="text-nest-900">{selfAssessment.deadlineLabel}</strong>.
          Tick each item off as you find it. Not everything will apply to you.
        </p>
        <div className="mt-6 print:hidden">
          <PrintButton />
        </div>

        <div className="mt-12 space-y-10 print:mt-8 print:space-y-6">
          {checklist.map((s) => (
            <div key={s.heading} className="break-inside-avoid">
              <h2 className="display text-[1.3rem] text-nest-900">{s.heading}</h2>
              {s.intro ? <p className="mt-1 text-[0.92rem] text-muted">{s.intro}</p> : null}
              <ul className="mt-4 space-y-2.5">
                {s.items.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-nest-900">
                    <span aria-hidden className="mt-1 h-4 w-4 flex-none rounded border border-nest-900/40" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-14 rounded-3xl bg-nest-950 p-8 text-ivory sm:p-10 print:hidden">
          <h2 className="display text-[1.4rem]">Rather hand it over?</h2>
          <p className="mt-2 text-ivory/75">
            We file Self Assessment returns from £250 where your records are in order. Book a free 10-minute call to
            get started.
          </p>
          <Link href="/contact#book" className={buttonClass("accent", "mt-6")}>
            Book a free call
          </Link>
        </div>

        <p className="mt-10 text-[0.82rem] leading-relaxed text-muted">
          This checklist is general information, not tax advice, and may not cover every situation. Contact{" "}
          {site.contact.email} or book a call for help with your own return.
        </p>
      </div>
    </section>
  );
}
