import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbSchema, pageMetadata } from "@/lib/seo";
import { site } from "@/lib/site";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { ButtonLink } from "@/components/Button";
import { Reveal } from "@/components/Reveal";
import { SectionHeading } from "@/components/SectionHeading";
import { Icon } from "@/components/Icon";
import { ToolLogos } from "@/components/ToolLogos";
import { CtaBanner } from "@/components/CtaBanner";
import { services } from "@/lib/services";
import { BrickDivider } from "@/components/BrickDivider";

export const metadata: Metadata = pageMetadata({
  title: "Services",
  description:
    "Bookkeeping, tax preparation and filing, VAT registration and compliance, and financial reporting for small businesses in the UK and Ireland.",
  path: "/services",
  image: "/images/bookkeeping-hero.jpg",
  imageAlt: "Hands sorting receipts and invoices next to a calculator",
  keywords: ["accounting services", "bookkeeping", "tax filing", "VAT compliance", "financial reporting", "small business accountant"],
});

export default function ServicesPage() {
  return (
    <>
      <JsonLd data={[
          {
            "@context": "https://schema.org",
            "@type": "ItemList",
            name: "LedgerNest services",
            itemListElement: services.map((s, i) => ({
              "@type": "ListItem",
              position: i + 1,
              name: s.title,
              url: `${site.url}/services/${s.slug}`,
            })),
          },
          breadcrumbSchema([["Services", "/services"]]),
        ]} />
      <PageHero
        title={
          <>
            Everything your numbers need, <em className="text-sheen">under one roof.</em>
          </>
        }
        intro="Four services that work together. Take one, or let us run the lot."
        image="/images/bookkeeping-hero.jpg"
        imageAlt="Hands sorting receipts and invoices next to a calculator"
      >
        <ButtonLink href="/pricing" icon={<ArrowRight className="h-4 w-4" />}>
          See pricing
        </ButtonLink>
      </PageHero>

      <section className="bg-ivory py-16 sm:py-32">
        <div className="container-x space-y-8">
          {services.map((s, i) => (
            <Reveal key={s.slug}>
              <Link
                href={`/services/${s.slug}`}
                className="group grid overflow-hidden rounded-3xl border border-nest-900/8 bg-white transition-all duration-700 ease-premium hover:border-accent/50 lg:grid-cols-2"
              >
                <div className={`relative min-h-[280px] overflow-hidden ${i % 2 ? "lg:order-2" : ""}`}>
                  <Image
                    src={s.images.hero}
                    alt={s.images.heroAlt}
                    fill
                    sizes="(min-width: 1024px) 50vw, 100vw"
                    className="object-cover transition-transform duration-[1.4s] ease-premium group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-nest-950/60 to-transparent" />
                  <span className="absolute bottom-6 left-6 rounded-full bg-ivory/90 px-3 py-1 text-[0.75rem] font-medium text-nest-900 backdrop-blur">
                    {s.tag}
                  </span>
                </div>
                <div className="flex flex-col p-6 sm:p-12">
                  <div className="flex items-center justify-between">
                    <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-nest-900 text-accent-light transition-transform duration-700 ease-premium group-hover:-rotate-6">
                      <Icon name={s.icon} className="h-6 w-6" />
                    </span>
                  </div>
                  <h2 className="display mt-8 text-[2rem] leading-tight text-nest-900 sm:text-[2.4rem]">{s.title}</h2>
                  <p className="mt-4 text-[1.02rem] leading-relaxed text-muted">{s.intro}</p>
                  <ul className="mt-6 grid gap-2.5 sm:grid-cols-2">
                    {s.included.slice(0, 4).map((x) => (
                      <li key={x.title} className="flex items-start gap-2.5 text-[0.92rem] text-nest-900">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent-deep" aria-hidden />
                        {x.title}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-auto pt-8">
                    <div className="flex items-center justify-between border-t border-nest-900/8 pt-6">
                      <span className="text-[0.9rem] font-medium text-nest-800">{s.pricing.from}</span>
                      <span className="flex items-center gap-2 text-[0.9rem] text-nest-900">
                        Explore
                        <span className="flex h-10 w-10 items-center justify-center rounded-full border border-nest-900/15 transition-all duration-500 ease-premium group-hover:border-nest-900 group-hover:bg-nest-900 group-hover:text-accent-light">
                          <ArrowUpRight className="h-4 w-4" aria-hidden />
                        </span>
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      <BrickDivider />
      <section className="py-16 sm:py-24">
        <div className="container-x">
          <SectionHeading
            align="center"
            title={
              <>
                We work in the tools <em className="text-sheen-deep">you already use</em>
              </>
            }
          />
        </div>
        <div className="mt-8 sm:mt-12">
          <ToolLogos />
        </div>
      </section>

      <CtaBanner />
    </>
  );
}
