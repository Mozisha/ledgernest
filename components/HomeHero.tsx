import { BannerSpace } from "./BannerSpace";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, BarChart3, BookOpen, Calculator } from "lucide-react";
import { ButtonLink } from "./Button";

/** The three service cards from the client's current home hero, worded as he has them. */
const heroServices = [
  {
    href: "/services/bookkeeping",
    Icon: BookOpen,
    title: "Bookkeeping & Accounts",
    text: "Flexible bookkeeping, data capture & account services for small businesses",
  },
  {
    href: "/services/tax-filing",
    Icon: Calculator,
    title: "Tax Preparation & Filing",
    text: "Tax computations, preparation, advisory and filing services for small businesses",
  },
  {
    href: "/services/financial-reporting",
    Icon: BarChart3,
    title: "Financial Reporting & Analysis",
    text: "Financial data categorisation, reporting & analysis services for small businesses",
  },
];

/**
 * Deliberately sparse: one headline, one line, one action. The entrance is CSS only,
 * so the headline shows with the first paint instead of waiting for JavaScript.
 */
export function HomeHero() {
  return (
    <section className="relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-nest-950">
      <div className="absolute inset-0 -z-20 animate-hero-zoom">
        <Image
          src="/images/hero-meeting.jpg"
          alt="Three women talking through plans around a table in a bright office"
          fill
          preload
          fetchPriority="high"
          sizes="100vw"
          className="object-cover object-[75%_center]"
        />
      </div>
      {/* Dark only behind the text on the left, clearing by 60% so the right side of the photo shows untouched. */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-nest-950/95 from-0% via-nest-950/55 via-35% to-transparent to-60%" />
      {/* A light shade at the top keeps the navigation readable. */}
      <div className="absolute inset-x-0 top-0 -z-10 h-40 bg-gradient-to-b from-nest-950/50 to-transparent" />

      <div className="container-x flex flex-1 flex-col justify-center pt-28 sm:pt-32 pb-12">
        <BannerSpace />
        <div className="max-w-[38rem]">
          <h1 className="display animate-fade-up text-[2.15rem] leading-[1.08] text-ivory [--rise:32px] [animation-delay:150ms] sm:text-[3.4rem] lg:text-[4rem]">
            Bookkeeping &amp; tax services <em className="text-sheen">for small businesses.</em>
          </h1>
          <p className="mt-4 animate-fade-up text-[1.02rem] sm:mt-6 text-ivory/70 [animation-delay:300ms] sm:text-[1.25rem]">
            From spreadsheet stress to smart solutions.
          </p>
          <div className="mt-8 sm:mt-10 flex animate-fade-up flex-col items-start gap-6 [animation-delay:450ms] sm:flex-row sm:items-center sm:gap-8">
            <ButtonLink href="/contact#book" icon={<ArrowRight className="h-4 w-4" />}>
              Book a session
            </ButtonLink>
            <Link
              href="/pricing"
              className="group inline-flex items-center gap-2 py-3 text-[0.95rem] text-ivory/80 transition-colors hover:text-accent-light"
            >
              <span className="link-underline">See pricing</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-500 ease-premium group-hover:translate-x-1" aria-hidden />
            </Link>
          </div>
        </div>
      </div>

      {/* The client's three service cards, frosted so the photo still shows through. */}
      <div className="container-x pb-10">
        <ul className="grid gap-2.5 md:grid-cols-3 md:gap-4">
          {heroServices.map(({ href, Icon, title, text }, i) => (
            <li
              key={href}
              className="animate-fade-up [--rise:24px]"
              style={{ animationDelay: `${650 + i * 120}ms` }}
            >
              <Link
                href={href}
                className="group flex h-full items-start gap-3 rounded-2xl border border-white/15 bg-nest-950/45 p-3.5 backdrop-blur-md sm:gap-4 sm:p-5 transition-colors duration-500 hover:border-accent/60 hover:bg-nest-950/60"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent/15 text-accent-light sm:h-10 sm:w-10">
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-[0.98rem] text-ivory sm:text-[1.05rem]">{title}</span>
                  <span className="mt-0.5 block text-[0.82rem] leading-snug text-ivory/65 sm:mt-1 sm:text-[0.9rem]">{text}</span>
                </span>
                <ArrowUpRight
                  className="mt-1 h-4 w-4 shrink-0 text-ivory/40 transition-all duration-500 ease-premium group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent-light"
                  aria-hidden
                />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
