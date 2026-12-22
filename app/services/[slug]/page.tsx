import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbSchema, faqSchema, pageMetadata, serviceDescriptions, serviceKeywords, serviceSchema } from "@/lib/seo";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { ButtonLink } from "@/components/Button";
import { Reveal, RevealGroup, RevealItem } from "@/components/Reveal";
import { SectionHeading } from "@/components/SectionHeading";
import { SpotlightCard } from "@/components/SpotlightCard";
import { ProcessTimeline } from "@/components/ProcessTimeline";
import { FaqAccordion } from "@/components/FaqAccordion";
import { CtaBanner } from "@/components/CtaBanner";
import { Icon } from "@/components/Icon";
import { getService, services } from "@/lib/services";
import { BrickDivider } from "@/components/BrickDivider";
import { Bricks } from "@/components/Bricks";
import { StatFigure } from "@/components/StatFigure";
import { CompareList } from "@/components/CompareList";
import { LedgerTicker } from "@/components/LedgerTicker";

export function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: PageProps<"/services/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) return {};
  return pageMetadata({
    title: service.title,
    description: serviceDescriptions[slug] ?? service.intro,
    path: `/services/${slug}`,
    image: service.images.hero,
    imageAlt: service.images.heroAlt,
    keywords: serviceKeywords[slug],
  });
}

export default async function ServicePage({ params }: PageProps<"/services/[slug]">) {
  const { slug } = await params;
  const s = getService(slug);
  if (!s) notFound();
  const others = services.filter((x) => x.slug !== s.slug);

  return (
    <>
      <JsonLd
        data={[
          serviceSchema(s),
          faqSchema(s.faqs),
          breadcrumbSchema([
            ["Services", "/services"],
            [s.title, `/services/${s.slug}`],
          ]),
        ]}
      />
      <PageHero title={s.heroTitle} intro={s.intro} image={s.images.hero} imageAlt={s.images.heroAlt}>
        <div className="flex flex-col gap-4 sm:flex-row">
          <ButtonLink href="/contact#book" icon={<ArrowRight className="h-4 w-4" />}>
            Book a session
          </ButtonLink>
          <ButtonLink href="/pricing" variant="outline-light">
            {s.pricing.from}
          </ButtonLink>
        </div>
      </PageHero>

      {/* Key figures, overlapping the hero */}
      <section className="relative z-10 bg-ivory">
        <div className="container-x">
          <RevealGroup className="-mt-10 grid grid-cols-3 overflow-hidden rounded-[20px] border border-nest-900/8 bg-white sm:-mt-12">
            {s.stats.map(([figure, label], i) => (
              <RevealItem
                key={label}
                className="group border-nest-900/8 px-2 py-5 text-center transition-colors duration-500 not-last:border-r hover:bg-nest-900/[0.025] sm:p-8"
              >
                <p className="display text-[1.3rem] leading-none text-nest-900 min-[400px]:text-[1.5rem] sm:text-[2.4rem] transition-transform duration-500 ease-premium group-hover:-translate-y-1">
                  <StatFigure figure={figure} delay={i * 0.15} />
                </p>
                <p className="mt-2 text-[0.75rem] leading-snug text-muted sm:text-[0.9rem]">{label}</p>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>

      {/* What's included */}
      <section className="bg-ivory py-16 sm:py-32">
        <div className="container-x">
          <SectionHeading title={s.includedHeading} />
          <RevealGroup className="mt-9 sm:mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3" stagger={0.08}>
            {s.included.map((item, i) => (
              <RevealItem key={item.title} className={`h-full ${i === 0 ? "lg:row-span-2" : ""}`}>
                <SpotlightCard className="flex h-full flex-col p-6 sm:p-8">
                  <span
                    className={`flex h-10 w-10 items-center justify-center rounded-xl transition-transform sm:h-12 sm:w-12 duration-700 ease-premium group-hover/spot:-rotate-6 ${
                      i === 0 ? "bg-accent/15 text-accent-deep" : "bg-cream text-nest-800"
                    }`}
                  >
                    <Icon name={item.icon} />
                  </span>
                  <h3 className={`display mt-5 text-[1.2rem] leading-snug text-nest-900 sm:mt-8 sm:text-[1.4rem] ${i === 0 ? "lg:text-[2rem]" : ""}`}>
                    {item.title}
                  </h3>
                  <p className={`mt-2 text-[0.94rem] leading-relaxed text-muted sm:mt-3 sm:text-[0.98rem]`}>{item.text}</p>
                  {i === 0 && (
                    <div className="mt-auto pt-7 sm:pt-10">
                      <LedgerTicker slug={s.slug} />
                    </div>
                  )}
                </SpotlightCard>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>

      {/* Before and after */}
      <section className="bg-white py-16 sm:py-32">
        <div className="container-x">
          <SectionHeading align="center" title={s.compare.heading} />
          <div className="mt-9 sm:mt-14 grid gap-6 md:grid-cols-2">
            {(
              [
                { label: "Before LedgerNest", items: s.compare.before, img: s.images.before, alt: s.images.beforeAlt, after: false },
                { label: "With LedgerNest", items: s.compare.after, img: s.images.after, alt: s.images.afterAlt, after: true },
              ] as const
            ).map((col, i) => (
              <Reveal key={col.label} delay={i * 0.12} className="h-full">
                <div className={`group h-full overflow-hidden rounded-3xl ${col.after ? "bg-cream text-nest-900" : "border border-nest-900/8 bg-white text-nest-900"}`}>
                  <div className="relative h-64 overflow-hidden">
                    <Image
                      src={col.img}
                      alt={col.alt}
                      fill
                      sizes="(min-width: 768px) 50vw, 100vw"
                      className={`object-cover transition-all duration-[1.2s] ease-premium group-hover:scale-105 ${
                        col.after ? "" : "grayscale group-hover:grayscale-0"
                      }`}
                    />
                    <span
                      className={`absolute top-5 left-5 rounded-full px-3 py-1 text-[0.75rem] font-medium ${
                        col.after ? "bg-accent text-nest-950" : "bg-white/90 text-nest-900"
                      }`}
                    >
                      {col.label}
                    </span>
                  </div>
                  <CompareList items={col.items} after={col.after} />
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Process */}
      <section className="bg-ivory py-16 sm:py-32">
        <div className="container-x">
          <SectionHeading title="A clear path from first call to done." />
          <div className="mt-10 sm:mt-16">
            <ProcessTimeline steps={s.process} />
          </div>
        </div>
      </section>

      {/* Who it's for */}
      <BrickDivider />
      <section className="py-16 sm:py-32">
        <div className="container-x">
          <SectionHeading title="Built for businesses like yours" />
          <RevealGroup className="mt-9 sm:mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {s.audience.map((a) => (
              <RevealItem key={a.title} className="h-full">
                <SpotlightCard className="h-full p-6 sm:p-8">
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-cream text-nest-800 transition-all duration-500 ease-premium group-hover/spot:-translate-y-1 group-hover/spot:rotate-6 group-hover/spot:bg-nest-900 group-hover/spot:text-accent-light">
                    <Icon name={a.icon} />
                  </span>
                  <h3 className="display mt-8 text-[1.3rem] text-nest-900">{a.title}</h3>
                  <p className="mt-2 text-[0.95rem] leading-relaxed text-muted">{a.text}</p>
                </SpotlightCard>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>

      {/* Facts and pricing */}
      <section className="bg-ivory py-16 sm:py-32">
        <div className="container-x grid gap-8 lg:grid-cols-[1.4fr_1fr]">
          <Reveal className="rounded-3xl border border-nest-900/8 bg-white p-6 sm:p-12">
            <h2 className="display text-[1.6rem] text-nest-900 sm:text-[2rem]">{s.facts.title}</h2>
            <dl className="mt-8">
              <RevealGroup className="divide-y divide-nest-900/8" stagger={0.08}>
                {s.facts.items.map(([k, v]) => (
                  <RevealItem key={k} className="group relative grid gap-1 py-4 pl-4 sm:grid-cols-2 sm:gap-6">
                    {/* An accent marker that grows on hover, like a highlighter on the row. */}
                    <span
                      aria-hidden
                      className="absolute top-4 bottom-4 left-0 w-[3px] origin-top scale-y-[0.35] rounded-full bg-nest-900/20 transition-all duration-500 ease-premium group-hover:scale-y-100 group-hover:bg-accent"
                    />
                    <dt className="text-[0.95rem] font-medium text-nest-900">{k}</dt>
                    <dd className="text-[0.95rem] text-muted">{v}</dd>
                  </RevealItem>
                ))}
              </RevealGroup>
            </dl>
          </Reveal>
          <Reveal delay={0.12} className="relative flex flex-col overflow-hidden rounded-3xl bg-cream p-6 text-nest-900 sm:p-12">
            {/* A little stack of bricks building in the corner: "built around your needs". */}
            <Bricks
              pattern={["...a", "..ga", ".gga", "ggga"]}
              palette={{ a: "bg-accent", g: "bg-nest-900/12" }}
              drop={90}
              stagger={0.07}
              className="pointer-events-none absolute top-6 right-6 [--cell:14px] sm:top-8 sm:right-8"
            />
            <p className="display relative pr-16 text-[2.4rem] leading-tight text-sheen-deep">{s.pricing.from}</p>
            <p className="mt-4 text-[1rem] leading-relaxed text-muted">{s.pricing.text}</p>
            <div className="mt-auto flex flex-col gap-3 pt-10">
              <ButtonLink href="/contact#book" icon={<ArrowRight className="h-4 w-4" />}>
                Book a session
              </ButtonLink>
            </div>
          </Reveal>
        </div>
      </section>

      {/* FAQs */}
      <section className="bg-white py-16 sm:py-32">
        <div className="container-x grid gap-8 sm:gap-12 lg:grid-cols-[1fr_1.6fr]">
          <SectionHeading title="Questions, answered" intro="Can't see yours? Ask us on WhatsApp; we reply within a day." />
          <Reveal delay={0.1}>
            <FaqAccordion items={s.faqs} />
          </Reveal>
        </div>
      </section>

      {/* Other services */}
      <section className="bg-ivory pt-16 sm:pt-32">
        <div className="container-x">
          <Reveal>
            <h2 className="display text-[1.45rem] text-nest-900 sm:text-[1.8rem]">Explore other services</h2>
          </Reveal>
          <RevealGroup className="mt-8 grid gap-4 md:grid-cols-3">
            {others.map((o) => (
              <RevealItem key={o.slug}>
                <Link
                  href={`/services/${o.slug}`}
                  className="group flex items-center gap-4 rounded-3xl border border-nest-900/8 bg-white p-5 transition-all duration-500 ease-premium hover:-translate-y-1 hover:border-accent/50"
                >
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-cream text-nest-800 transition-colors group-hover:bg-nest-900 group-hover:text-accent-light">
                    <Icon name={o.icon} />
                  </span>
                  <span className="flex-1">
                    <span className="block font-medium text-nest-900">{o.title}</span>
                    <span className="block text-[0.85rem] text-muted">{o.short}</span>
                  </span>
                  <ArrowUpRight className="h-5 w-5 text-nest-900/30 transition-all group-hover:text-accent-deep" aria-hidden />
                </Link>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </section>

      <CtaBanner />
    </>
  );
}
