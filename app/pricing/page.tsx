import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { SectionHeading } from "@/components/SectionHeading";
import { ProcessTimeline } from "@/components/ProcessTimeline";
import { CtaBanner } from "@/components/CtaBanner";
import { onboarding } from "@/lib/onboarding";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Fixed monthly fees for bookkeeping, VAT and tax in the UK and Ireland, agreed after a free 15-minute call. No surprise hourly bills.",
  alternates: { canonical: "/pricing" },
};

const steps = onboarding.map((s, i) => ({ ...s, time: ["15 min", "Day 1–2", "Within a week", "Go live"][i] }));

export default function PricingPage() {
  return (
    <>
      <PageHero
        title={
          <>
            A fixed fee that <em className="text-sheen">fits your business.</em>
          </>
        }
        intro="Every business is different, so we agree one fixed monthly fee after a free 15-minute call. No surprise hourly bills."
        image="/images/pricing-hero.jpg"
        imageAlt="Two people talking over coffee in a bright office"
      />

      <section className="py-24 sm:py-32">
        <div className="container-x">
          <SectionHeading
            align="center"
            title={
              <>
                How we finalise <em>your tailored plan</em>
              </>
            }
          />
          <div className="mt-16">
            <ProcessTimeline steps={steps} bricks />
          </div>
        </div>
      </section>

      <CtaBanner />
    </>
  );
}
