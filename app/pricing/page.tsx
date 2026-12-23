import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbSchema, pageMetadata, pricingSchema } from "@/lib/seo";
import { ArrowRight, Check } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { SectionHeading } from "@/components/SectionHeading";
import { ProcessTimeline } from "@/components/ProcessTimeline";
import { CtaBanner } from "@/components/CtaBanner";
import { ButtonLink } from "@/components/Button";
import { Reveal, RevealGroup, RevealItem } from "@/components/Reveal";
import { onboarding } from "@/lib/onboarding";
import { annualOffer, annualPrice, gbp, oneOffFiling, plans } from "@/lib/pricing";

export const metadata: Metadata = pageMetadata({
  title: "Pricing",
  description:
    "Monthly bookkeeping, VAT and tax plans from £150 a month, plus one-off tax filing from £250, for small businesses in the UK and Ireland.",
  path: "/pricing",
  image: "/images/pricing-hero.jpg",
  imageAlt: "Two people talking over coffee in a bright office",
  keywords: ["accountant prices UK", "bookkeeping cost per month", "fixed fee accountant", "Self Assessment filing cost", "small business accounting packages"],
});

const steps = onboarding.map((s, i) => ({ ...s, time: ["Free · ~10 min", "After the call", "Schedule & cost", "Sign & start"][i] }));

export default function PricingPage() {
  return (
    <>
      <JsonLd data={[pricingSchema(), breadcrumbSchema([["Pricing", "/pricing"]])]} />
      <PageHero
        title={
          <>
            Clear monthly plans that <em className="text-sheen">grow with you.</em>
          </>
        }
        intro="Pick the plan that fits how busy your books are. Every price is monthly, with a one-off onboarding fee to set you up."
        image="/images/pricing-hero.jpg"
        imageAlt="Two people talking over coffee in a bright office"
      />

      {/* Monthly plans */}
      <section className="py-16 sm:py-28">
        <div className="container-x">
          <SectionHeading
            align="center"
            title={
              <>
                Monthly plans, <em>no surprises.</em>
              </>
            }
            intro={annualOffer.text}
          />
          <RevealGroup as="ul" className="mt-10 grid items-stretch gap-5 sm:mt-16 lg:grid-cols-3" stagger={0.1}>
            {plans.map((p) => (
              <RevealItem as="li" key={p.name} className="h-full">
                <div
                  className={`flex h-full flex-col rounded-3xl p-6 sm:p-9 ${
                    p.featured ? "bg-nest-900 text-ivory" : "border border-nest-900/8 bg-white text-nest-900"
                  }`}
                >
                  <h3 className="display text-[1.5rem] sm:text-[1.8rem]">{p.name}</h3>
                  <p className={`mt-2 text-[0.95rem] ${p.featured ? "text-ivory/70" : "text-muted"}`}>{p.fit}</p>
                  <p className="mt-6 flex items-baseline gap-2">
                    <span className="display text-[2.6rem] leading-none sm:text-[3.2rem]">{gbp(p.price)}</span>
                    <span className={`text-[0.95rem] ${p.featured ? "text-ivory/70" : "text-muted"}`}>a month</span>
                  </p>
                  <p className={`mt-2 text-[0.9rem] ${p.featured ? "text-ivory/70" : "text-muted"}`}>
                    + {gbp(p.onboarding)} onboarding (waived if you pay annually)
                  </p>
                  <p
                    className={`mt-4 rounded-2xl px-4 py-3 text-[0.9rem] ${
                      p.featured ? "bg-ivory/10 text-ivory" : "bg-cream text-nest-900"
                    }`}
                  >
                    Or <strong>{gbp(annualPrice(p).year)} a year</strong> paid upfront: you save{" "}
                    <strong>{gbp(annualPrice(p).saving)}</strong> plus the {gbp(p.onboarding)} onboarding fee.
                  </p>
                  <ul className="mt-7 grid gap-3">
                    {p.features.map((f) => (
                      <li key={f} className="flex items-start gap-2.5 text-[0.95rem]">
                        <Check className={`mt-0.5 h-4 w-4 shrink-0 ${p.featured ? "text-accent-light" : "text-accent-deep"}`} aria-hidden />
                        {f}
                      </li>
                    ))}
                  </ul>
                  <p
                    className={`mt-7 border-t pt-5 text-[0.85rem] leading-relaxed ${
                      p.featured ? "border-ivory/15 text-ivory/65" : "border-nest-900/8 text-muted"
                    }`}
                  >
                    {p.fairUse}
                  </p>
                  <div className="mt-auto pt-7">
                    <ButtonLink
                      href="/contact#book"
                      variant={p.featured ? "light" : "outline-dark"}
                      className="w-full"
                      icon={<ArrowRight className="h-4 w-4" />}
                    >
                      Start with {p.name}
                    </ButtonLink>
                  </div>
                </div>
              </RevealItem>
            ))}
          </RevealGroup>

          {/* One-off filing */}
          <Reveal delay={0.1} className="mt-5">
            <div className="flex flex-col gap-6 rounded-3xl bg-cream p-6 sm:p-9 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-2xl">
                <h3 className="display text-[1.4rem] text-nest-900 sm:text-[1.7rem]">
                  Just need one return filed? <span className="whitespace-nowrap">{gbp(oneOffFiling.price)}</span>
                </h3>
                <p className="mt-2 text-[0.98rem] text-muted">
                  {oneOffFiling.text} {oneOffFiling.note}
                </p>
              </div>
              <ButtonLink href="/contact#book" variant="dark" className="shrink-0" icon={<ArrowRight className="h-4 w-4" />}>
                Book a one-off filing
              </ButtonLink>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="pb-16 sm:pb-32">
        <div className="container-x">
          <SectionHeading
            align="center"
            title={
              <>
                How we <em>get you started</em>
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
