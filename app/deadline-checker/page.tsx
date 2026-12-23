import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { PageHero } from "@/components/PageHero";
import { DeadlineChecker } from "@/components/DeadlineChecker";

export const metadata: Metadata = pageMetadata({
  title: "Tax Deadline Checker",
  description:
    "Free tax deadline checker for UK and Irish small businesses: Self Assessment, Corporation Tax, company accounts and VAT dates, with email reminders.",
  path: "/deadline-checker",
  image: "/images/tax-filing-hero.jpg",
  imageAlt: "Tax documents and a calculator on a desk",
  keywords: ["tax deadline checker", "Self Assessment deadline", "Corporation Tax deadline", "VAT return deadline", "CT1 deadline"],
});

export default function DeadlineCheckerPage() {
  return (
    <>
      <PageHero
        title={
          <>
            Never miss a tax <em>deadline.</em>
          </>
        }
        intro="Answer a few questions to see your next Self Assessment, company and VAT dates in the UK or Ireland, and get reminders by email."
        image="/images/tax-filing-hero.jpg"
        imageAlt="Tax documents and a calculator on a desk"
      />
      <section className="py-16 sm:py-24">
        <div className="container-x">
          <DeadlineChecker />
        </div>
      </section>
    </>
  );
}
