import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { SectionHeading } from "@/components/SectionHeading";
import { ProcessTimeline } from "@/components/ProcessTimeline";
import { CtaBanner } from "@/components/CtaBanner";
import { onboarding } from "@/lib/onboarding";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Progressive pricing for bookkeeping, VAT and tax in the UK and Ireland, based on your needs and agreed after a 30-minute onboarding call.",
  alternates: { canonical: "/pricing" },
};

const steps = onboarding.map((s, i) => ({ ...s, time: ["~30 min", "After the call", "Schedule & cost", "Sign & start"][i] }));

export default function PricingPage() {
  return (
    <>
      <PageHero
        title={
          <>
            Progressive pricing that <em className="text-sheen">fits your needs.</em>
          </>
        }
        intro="We bill based on your needs and the work it takes to put your books and taxes in order, assessed on a call and a short survey."
        image="/images/pricing-hero.jpg"
        imageAlt="Two people talking over coffee in a bright office"
      />

      <section className="py-16 sm:py-32">
        <div className="container-x">
          <SectionHeading
            align="center"
            title={
              <>
                How we finalise <em>your tailored plan</em>
              </>
            }
          />
          <div className="mt-10 sm:mt-16">
            <ProcessTimeline steps={steps} bricks />
          </div>
        </div>
      </section>

      <CtaBanner />
    </>
  );
}
