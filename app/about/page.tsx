import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbSchema, pageMetadata, webPageSchema } from "@/lib/seo";
import { ArrowRight } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { ButtonLink } from "@/components/Button";
import { Reveal } from "@/components/Reveal";
import { SectionHeading } from "@/components/SectionHeading";
import { ChevronBands } from "@/components/ChevronBands";
import { LogoMark } from "@/components/Logo";
import { ParallaxImage } from "@/components/ParallaxImage";
import { CtaBanner } from "@/components/CtaBanner";
import { site } from "@/lib/site";
import { BrickDivider } from "@/components/BrickDivider";
import { PhotoFan } from "@/components/PhotoFan";

export const metadata: Metadata = pageMetadata({
  title: "About",
  description:
    "LedgerNest was founded in 2025 to make UK and Ireland tax compliance structured, personal and stress-free for small businesses.",
  path: "/about",
  image: "/images/about-hero.jpg",
  imageAlt: "Advisory team collaborating around a laptop in an office",
  keywords: ["about LedgerNest", "UK and Ireland tax advisers", "small business tax partner", "London accountants"],
});

const glance = [
  ["Founded", String(site.founded)],
  ["Regions served", "United Kingdom & Ireland"],
  ["Core focus", "Small businesses, startups & freelancers"],
  ["Supported tools", "Xero, QuickBooks, Sage, Dext"],
];

export default function AboutPage() {
  return (
    <>
      <JsonLd data={[
          webPageSchema("AboutPage", { name: "About LedgerNest", description: String(metadata.description), path: "/about" }),
          breadcrumbSchema([["About", "/about"]]),
        ]} />
      <PageHero
        title={
          <>
            Built to take the tax stress out of <em className="text-sheen">running a small business.</em>
          </>
        }
        intro="Founded in 2025 with a clear mission: making UK and Ireland tax compliance structured, personal and stress-free."
        image="/images/about-hero.jpg"
        imageAlt="Advisory team collaborating around a laptop in an office"
      />

      {/* Story */}
      <section className="bg-ivory py-16 sm:py-32">
        <div className="container-x grid gap-10 sm:gap-16 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <SectionHeading
              title={
                <>
                  From spreadsheet stress <em>to smart solutions.</em>
                </>
              }
            />
            <Reveal delay={0.1} className="mt-8 max-w-2xl space-y-5 text-[1.08rem] leading-relaxed text-muted">
              <p>
                Built with small business owners in mind, LedgerNest provides clear, personalised tax support, from
                everyday bookkeeping and accounts to VAT registration and filing returns across the UK and Ireland.
              </p>
              <p>
                The name symbolises our mission: creating a safe, well-structured space where your finances are
                organised securely and professionally. The idea took flight in early 2025, when our founder, an advisor
                experienced in fiscal analysis and enterprise support, saw how overwhelmed sole traders and
                microbusinesses felt by tax regulations and reporting requirements.
              </p>
              <p>
                Our plans are flexible starting points, not fixed packages. We shape them around the human support
                that freelancers, consultants, e-commerce founders and family-run businesses need: clarity, not
                complexity.
              </p>
            </Reveal>
            <PhotoFan />
          </div>
          <Reveal delay={0.2} className="self-start lg:sticky lg:top-28">
            <div className="overflow-hidden rounded-3xl bg-cream p-6 text-nest-900 sm:p-10">
              <h2 className="display text-[1.6rem] text-nest-900">At a glance</h2>
              <dl className="mt-6 divide-y divide-nest-900/10">
                {glance.map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-6 py-4">
                    <dt className="text-[0.92rem] text-muted">{k}</dt>
                    <dd className="text-right text-[0.95rem]">{v}</dd>
                  </div>
                ))}
              </dl>
              <ButtonLink href="/contact#book" className="mt-8 w-full" icon={<ArrowRight className="h-4 w-4" />}>
                Schedule an intro call
              </ButtonLink>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Values */}
      <section className="bg-ivory pb-16 sm:pb-32">
        <div className="container-x">
          <ChevronBands />
        </div>
      </section>

      {/* Founder */}
      <BrickDivider />
      <section className="overflow-hidden py-16 sm:py-32">
        <div className="container-x grid items-center gap-10 sm:gap-14 lg:grid-cols-[1fr_1.3fr] lg:gap-20">
          <Reveal className="relative">
            {/* A accent frame offset behind the portrait. */}
            <div className="absolute inset-0 translate-x-4 translate-y-4 rounded-3xl border border-accent/40" aria-hidden />
            <ParallaxImage
              src="/images/umaru-kamara.jpeg"
              alt="Umaru Kamara, Founder and Managing Director of LedgerNest Tax Advisory"
              sizes="(min-width: 1024px) 40vw, 100vw"
              strength={30}
              className="aspect-[4/5] rounded-3xl ring-1 ring-ivory/10"
            />
            <div className="absolute -bottom-6 left-6 flex animate-float items-center gap-3 rounded-2xl bg-nest-900 px-4 py-3 text-ivory shadow-xl sm:left-auto sm:-right-6">
              <LogoMark className="h-8 w-8 text-accent-light" eye="var(--color-nest-900)" />
              <span className="text-[0.8rem] leading-tight">
                Founder &amp; MD
                <span className="block text-ivory/60">10+ years in finance</span>
              </span>
            </div>
          </Reveal>
          <div>
            <SectionHeading
              title="Umaru Kamara"
              intro="Founder & Managing Director, LedgerNest Tax Advisory"
            />
            <Reveal delay={0.1} className="mt-8 max-w-2xl text-[1.05rem] leading-relaxed text-muted">
              <p>
                Holding a Master&rsquo;s degree across Economics, Finance, Data Science and Public Administration,
                Umaru brings over a decade of multidisciplinary financial expertise to UK and Ireland small business
                advisory. His career spans both private enterprise and senior fiscal analysis, including budgetary
                oversight work with the Parliamentary Budget Office in Sierra Leone, giving founders institutional-grade
                rigour delivered with personal care.
              </p>
            </Reveal>
            <Reveal delay={0.2} className="mt-8 sm:mt-10 flex flex-col gap-4 sm:flex-row">
              <ButtonLink href="/contact#book" icon={<ArrowRight className="h-4 w-4" />}>
                Book a call with Umaru
              </ButtonLink>
              {site.founderLinkedIn && (
                <ButtonLink href={site.founderLinkedIn} external variant="outline-light">
                  View on LinkedIn
                </ButtonLink>
              )}
            </Reveal>
          </div>
        </div>
      </section>

      <CtaBanner />
    </>
  );
}
