import type { Metadata } from "next";
import { Check } from "lucide-react";
import { pageMetadata } from "@/lib/seo";
import { PageHero } from "@/components/PageHero";
import { ChecklistSignup } from "@/components/ChecklistSignup";
import { selfAssessment } from "@/lib/self-assessment";
import { checklist } from "@/lib/sa-checklist";

export const metadata: Metadata = pageMetadata({
  title: "Free Self Assessment Document Checklist",
  description: `Get our free checklist of every document you need for your ${selfAssessment.taxYear} Self Assessment tax return, due ${selfAssessment.deadlineLabel}.`,
  path: selfAssessment.checklistPath,
  image: "/images/tax-filing-hero.jpg",
  imageAlt: "Tax documents and a calculator on a desk",
  keywords: ["Self Assessment checklist", "tax return documents", "31 January deadline", "self assessment UK"],
});

export default function ChecklistPage() {
  return (
    <>
      <PageHero
        title={
          <>
            Your free Self Assessment <em>checklist.</em>
          </>
        }
        intro={`Everything to gather for your ${selfAssessment.taxYear} tax return before the ${selfAssessment.deadlineLabel} deadline, on one printable page.`}
        image="/images/tax-filing-hero.jpg"
        imageAlt="Tax documents and a calculator on a desk"
      />

      <section className="py-16 sm:py-24">
        <div className="container-x grid gap-12 lg:grid-cols-[1fr_minmax(0,520px)] lg:gap-20">
          <div>
            <h2 className="display text-[1.6rem] text-nest-900 sm:text-[2rem]">What&rsquo;s in it</h2>
            <p className="mt-4 max-w-xl text-muted">
              A plain-English list of the records HMRC expects you to have to hand, grouped so you can tick them off as
              you go.
            </p>
            <ul className="mt-8 grid gap-3 sm:grid-cols-2">
              {checklist.map((s) => (
                <li key={s.heading} className="flex items-start gap-3 text-nest-900">
                  <Check className="mt-1 h-4 w-4 flex-none text-nest-800" aria-hidden />
                  {s.heading}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-3xl border border-line bg-white p-7 sm:p-10">
            <h2 className="display text-[1.4rem] text-nest-900">Get the checklist</h2>
            <p className="mt-2 mb-6 text-muted">Enter your details and open it straight away.</p>
            <ChecklistSignup />
          </div>
        </div>
      </section>
    </>
  );
}
