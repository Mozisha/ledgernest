import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbSchema, pageMetadata, webPageSchema } from "@/lib/seo";
import { ArrowUpRight, CalendarDays, Mail, MessageCircle } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { Reveal } from "@/components/Reveal";
import { site, whatsappLink } from "@/lib/site";
import { ChatPhoto } from "@/components/ChatPhoto";
import { BookingCalendar } from "@/components/BookingCalendar";
import { SectionHeading } from "@/components/SectionHeading";
import { brandColour } from "@/lib/theme";
import { siteTheme } from "@/lib/site-theme";

export const metadata: Metadata = pageMetadata({
  title: "Book a Session",
  description:
    "Book a free 10-minute onboarding call with LedgerNest, or message us on WhatsApp or email. Bookkeeping, VAT and tax help for UK and Irish small businesses.",
  path: "/contact",
  image: "/images/contact-hero.jpg",
  imageAlt: "Advisor and client discussing figures on a laptop",
  keywords: ["book an accountant", "free accountant consultation", "contact LedgerNest", "accountant WhatsApp"],
});

const channels = [
  {
    Icon: MessageCircle,
    label: "WhatsApp",
    value: site.contact.whatsappDisplay,
    href: whatsappLink(),
    note: "Fastest way to reach us",
  },
  {
    Icon: Mail,
    label: "Email",
    value: site.contact.email,
    href: `mailto:${site.contact.email}`,
    note: "For documents and detailed questions",
  },
  {
    Icon: CalendarDays,
    label: "Book a call",
    value: "Free 10-minute onboarding call",
    href: "#book",
    note: "Pick a time in the calendar above",
  },
];

export default function ContactPage() {
  return (
    <>
      <JsonLd data={[
          webPageSchema("ContactPage", { name: "Book a session with LedgerNest", description: String(metadata.description), path: "/contact" }),
          breadcrumbSchema([["Book a Session", "/contact"]]),
        ]} />
      <PageHero
        title={
          <>
            Let&rsquo;s get your numbers <em className="text-sheen">sorted.</em>
          </>
        }
        intro="Pick a time for your free 10-minute onboarding call below, or message us on WhatsApp or email. No jargon, no obligation."
        image="/images/contact-hero.jpg"
        imageAlt="Advisor and client discussing figures on a laptop"
      />

      {/* Booking calendar */}
      <section id="book" className="scroll-mt-24 bg-ivory pt-16 sm:pt-32">
        <div className="container-x">
          <SectionHeading
            align="center"
            title={
              <>
                Book your <em>free 10-minute call.</em>
              </>
            }
            intro="Choose a day and time that suits you. You'll get a confirmation by email straight away."
          />
          <Reveal delay={0.1} className="mt-8 sm:mt-12 overflow-hidden rounded-3xl border border-nest-900/8 bg-white p-2 shadow-[0_30px_60px_-40px_rgba(0,0,0,0.35)] sm:p-4">
            <div className="h-[720px] sm:h-[640px]">
              <BookingCalendar brand={brandColour(siteTheme.brand)} />
            </div>
          </Reveal>
          <p className="mt-4 text-center text-[0.85rem] text-muted">
            Calendar not loading?{" "}
            <a href={site.booking.url} target="_blank" rel="noopener noreferrer" className="link-underline text-nest-900">
              Book on Cal.com
            </a>
          </p>
        </div>
      </section>

      {/* Other ways to reach us */}
      <section className="bg-ivory py-16 sm:py-32">
        <div className="container-x">
          <SectionHeading
            align="center"
            title={
              <>
                Prefer to <em>message us?</em>
              </>
            }
            intro="Send a WhatsApp or an email and we'll get back to you."
          />
          <div className="mt-8 sm:mt-12 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_1fr] lg:items-center">
            <div className="space-y-5">
              {channels.map(({ Icon, label, value, href, note }, i) => (
                <Reveal key={label} delay={i * 0.1}>
                  <a
                    href={href}
                    target={href.startsWith("http") ? "_blank" : undefined}
                    rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
                    className="group flex items-center gap-4 rounded-[20px] border border-nest-900/8 bg-white p-5 transition-all duration-500 ease-premium hover:-translate-y-1 hover:border-accent/50 sm:gap-5 sm:p-6"
                  >
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-nest-900 text-accent-light transition-transform duration-500 ease-premium group-hover:-rotate-6 sm:h-14 sm:w-14">
                      <Icon className="h-6 w-6" strokeWidth={1.5} aria-hidden />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[0.72rem] font-semibold tracking-[0.18em] text-muted uppercase">{label}</span>
                      <span className="mt-1 block truncate font-display text-[1.15rem] text-nest-900 sm:text-[1.25rem]">{value}</span>
                      <span className="block text-[0.85rem] text-muted">{note}</span>
                    </span>
                    <ArrowUpRight className="hidden h-5 w-5 shrink-0 text-nest-900/30 transition-colors group-hover:text-accent-deep sm:block" aria-hidden />
                  </a>
                </Reveal>
              ))}
            </div>
            <Reveal delay={0.2}>
              <ChatPhoto />
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
