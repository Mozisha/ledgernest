import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { HomeHero } from "@/components/HomeHero";
import { SectionHeading } from "@/components/SectionHeading";
import { Reveal, RevealGroup, RevealItem } from "@/components/Reveal";
import { CountUp } from "@/components/CountUp";
import { ScatterLedger } from "@/components/ScatterLedger";
import { StepCards } from "@/components/StepCards";
import { CtaBanner } from "@/components/CtaBanner";
import { services } from "@/lib/services";
import { Bricks } from "@/components/Bricks";
import { BrickDivider } from "@/components/BrickDivider";
import { AudienceGallery } from "@/components/AudienceGallery";
import { ClientLogos } from "@/components/ClientLogos";
import { ToolLogos } from "@/components/ToolLogos";
import { GoogleReviewLinks } from "@/components/GoogleReviewLinks";
import { InstagramFeed } from "@/components/InstagramFeed";

/** Little brick bar charts above the figures: growth for "100%", a shrinking wait for "<24h". */
const rising = ["...a", "..ga", ".gga", "ggga"];
const falling = ["a...", "ag..", "agg.", "aggg"];
const barColours = { a: "bg-accent", g: "bg-nest-900/15" };

/** What the client's live home page lists under each service ("Vat Reiteration" read as VAT registration). */
const homeServiceItems: Record<string, string[]> = {
  bookkeeping: ["Data entry and capture", "Accounting", "Business reporting"],
  "tax-filing": ["Tax computation", "Tax advisory", "Tax filing"],
  "vat-compliance": ["VAT registration", "VAT compliance advisory"],
  "financial-reporting": ["Financial analysis", "Business reporting & advisory"],
};

const reasons = [
  { title: "Tax solutions for UK & Ireland", text: "Cross-border know-how, especially helpful for those operating between both jurisdictions." },
  { title: "Freelancers, e-commerce, creatives & consultants", text: "Support built around how you actually work." },
  { title: "Micro & early-stage businesses", text: "Where cash flow is tight and every cent counts." },
];

export default function Home() {
  return (
    <>
      <HomeHero />

      {/* Why SMBs choose LedgerNest, then the niche (in the order of the client's live site) */}
      <section className="py-16 sm:py-28">
        <div className="container-x">
          <SectionHeading
            title={
              <>
                Why SMBs choose <em>LedgerNest.</em>
              </>
            }
          />
          <RevealGroup as="ul" className="mt-8 sm:mt-12 grid divide-y divide-nest-900/10 border-y border-nest-900/10 md:grid-cols-3 md:divide-y-0" stagger={0.1}>
            {reasons.map((r) => (
              <RevealItem as="li" key={r.title} className="py-8 md:pr-10">
                <h3 className="font-display text-[1.2rem] text-nest-900">{r.title}</h3>
                <p className="mt-2 text-[1rem] text-muted">{r.text}</p>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
        <div className="container-x mt-14 grid gap-10 sm:gap-16 sm:mt-28 lg:grid-cols-[1.2fr_1fr] lg:items-end">
          <SectionHeading
            title={
              <>
                Our niche: small business, <em>big care.</em>
              </>
            }
            intro="We understand the real-world worries: tax deadlines, changing regulations, VAT confusion, and the challenge of “doing it all” without a full finance team. That’s where LedgerNest steps in, with both expertise and empathy."
          />
          <Reveal delay={0.1} className="grid grid-cols-2 gap-8">
            <div>
              <Bricks pattern={rising} palette={barColours} drop={70} stagger={0.08} className="mb-5 [--cell:14px]" />
              <p className="display text-[2.5rem] leading-none text-nest-900 sm:text-[3.6rem]">
                <CountUp to={100} suffix="%" />
              </p>
              <p className="mt-3 text-[0.95rem] text-muted">Cloud-based and paperless</p>
            </div>
            <div>
              <Bricks pattern={falling} palette={barColours} drop={70} stagger={0.08} delay={0.15} className="mb-5 [--cell:14px]" />
              <p className="display text-[2.5rem] leading-none text-nest-900 sm:text-[3.6rem]">
                &lt;<CountUp to={24} suffix="h" />
              </p>
              <p className="mt-3 text-[0.95rem] text-muted">Replies on WhatsApp &amp; email</p>
            </div>
          </Reveal>
        </div>
        <div className="container-x mt-10 sm:mt-20">
          <AudienceGallery />
        </div>
        {/* Client logos, as on the live site's home page */}
        <div className="container-x mt-14 sm:mt-32">
          <ClientLogos />
        </div>
      </section>

      <BrickDivider />

      {/* Services */}
      <section className="overflow-x-clip py-16 sm:py-28">
        <div className="container-x">
          <SectionHeading
            title={
              <>
                From spreadsheet stress <em>to smart solutions.</em>
              </>
            }
          />
          <div className="mt-10 sm:mt-16 grid items-start gap-8 sm:gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
            <Reveal className="lg:sticky lg:top-28">
              <ScatterLedger />
            </Reveal>
            <RevealGroup as="ul" className="divide-y divide-nest-900/10 border-y border-nest-900/10">
              {services.map((s) => (
                <RevealItem as="li" key={s.slug}>
                  <Link href={`/services/${s.slug}`} className="group flex items-start justify-between gap-6 py-8">
                    <span>
                      <span className="block font-display text-[1.2rem] text-nest-900 transition-colors group-hover:text-accent-deep sm:text-[1.6rem]">
                        {s.title}
                      </span>
                      <span className="mt-3 flex flex-wrap gap-2">
                        {homeServiceItems[s.slug].map((item) => (
                          <span
                            key={item}
                            className="rounded-full border border-nest-900/10 px-3 py-1 text-[0.85rem] text-muted transition-colors duration-500 group-hover:border-accent/40"
                          >
                            {item}
                          </span>
                        ))}
                      </span>
                    </span>
                    <ArrowUpRight
                      className="mt-2 h-5 w-5 shrink-0 text-nest-900/30 transition-all duration-500 ease-premium group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-accent-deep"
                      aria-hidden
                    />
                  </Link>
                </RevealItem>
              ))}
            </RevealGroup>
          </div>
        </div>
      </section>

      {/* Tools, as on the live site's home page */}
      <section className="py-14 sm:py-24">
        <div className="container-x">
          <SectionHeading
            align="center"
            title={
              <>
                We simplify your finance with <em>cutting-edge technologies.</em>
              </>
            }
            intro="We use the best finance and reporting tools in the business."
          />
        </div>
        <div className="mt-8 sm:mt-12">
          <ToolLogos />
        </div>
      </section>

      {/* How it works */}
      <section className="pt-12">
        <div className="container-x">
          <StepCards>
            <SectionHeading
              title={
                <>
                  Four steps to <em>stress-free books.</em>
                </>
              }
            />
          </StepCards>
        </div>
      </section>

      {/* Testimonial */}
      <section className="py-16 sm:py-28">
        <Reveal className="container-x mx-auto max-w-4xl text-center">
          <blockquote className="display text-[1.35rem] leading-snug text-nest-900 sm:text-[2.3rem]">
            &ldquo;Professional, personalised accounting solutions. Their support has been a vital part of our continued
            growth and success.&rdquo;
          </blockquote>
          <p className="mt-8 text-[1rem] text-nest-900">Gladys Williams</p>
          <p className="text-[0.9rem] text-muted">Founder, Nessa Cleaning Services</p>
          <GoogleReviewLinks className="mt-10" />
        </Reveal>
      </section>

      <InstagramFeed />

      <CtaBanner />
    </>
  );
}
