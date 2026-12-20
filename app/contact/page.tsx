import type { Metadata } from "next";
import { Suspense } from "react";
import { ArrowUpRight, Mail, MessageCircle } from "lucide-react";
import { PageHero } from "@/components/PageHero";
import { Reveal } from "@/components/Reveal";
import { ContactForm, ContactFormWithParams } from "@/components/ContactForm";
import { site, whatsappLink } from "@/lib/site";
import { ChatPhoto } from "@/components/ChatPhoto";
import { BookingCalendar } from "@/components/BookingCalendar";
import { SectionHeading } from "@/components/SectionHeading";
import { brandColour } from "@/lib/theme";
import { siteTheme } from "@/lib/site-theme";

export const metadata: Metadata = {
  title: "Book a Session",
  description: "Book a 30-minute onboarding call with LedgerNest, or message us on WhatsApp or email.",
  alternates: { canonical: "/contact" },
};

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
];

export default function ContactPage() {
  return (
    <>
      <PageHero
        title={
          <>
            Let&rsquo;s get your numbers <em className="text-sheen">sorted.</em>
          </>
        }
        intro="Pick a time for your 30-minute onboarding call below, or send us a message. No jargon, no obligation."
        image="/images/contact-hero.jpg"
        imageAlt="Advisor and client discussing figures on a laptop"
      />

      {/* Booking calendar */}
      <section id="book" className="scroll-mt-24 bg-ivory pt-24 sm:pt-32">
        <div className="container-x">
          <SectionHeading
            align="center"
            title={
              <>
                Book your <em>30-minute call.</em>
              </>
            }
            intro="Choose a day and time that suits you. You'll get a confirmation by email straight away."
          />
          <Reveal delay={0.1} className="mt-12 overflow-hidden rounded-3xl border border-nest-900/8 bg-white p-2 shadow-[0_30px_60px_-40px_rgba(0,0,0,0.35)] sm:p-4">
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

      <section className="bg-ivory py-24 sm:py-32">
        <div className="container-x grid grid-cols-1 gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
          <div className="space-y-5">
            {channels.map(({ Icon, label, value, href, note }, i) => (
              <Reveal key={label} delay={i * 0.1}>
                <a
                  href={href}
                  target={href.startsWith("http") ? "_blank" : undefined}
                  rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
                  className="group flex items-center gap-4 rounded-[20px] border border-nest-900/8 bg-white p-5 transition-all sm:gap-5 sm:p-6 duration-500 ease-premium hover:-translate-y-1 hover:border-accent/50"
                >
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-nest-900 sm:h-14 sm:w-14 text-accent-light transition-transform duration-500 ease-premium group-hover:-rotate-6">
                    <Icon className="h-6 w-6" strokeWidth={1.5} aria-hidden />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[0.72rem] font-semibold tracking-[0.18em] text-muted uppercase">{label}</span>
                    <span className="mt-1 block truncate font-display text-[1.15rem] text-nest-900 sm:text-[1.25rem]">{value}</span>
                    <span className="block text-[0.85rem] text-muted">{note}</span>
                  </span>
                  <ArrowUpRight className="hidden h-5 w-5 shrink-0 text-nest-900/30 sm:block transition-colors group-hover:text-accent-deep" aria-hidden />
                </a>
              </Reveal>
            ))}
            <Reveal delay={0.2}>
              <ChatPhoto />
            </Reveal>
          </div>

          <Reveal delay={0.1} className="rounded-3xl border border-nest-900/8 bg-white p-7 sm:p-12">
            <h2 className="display text-[2rem] text-nest-900">Prefer to send a message?</h2>
            <p className="mt-2 mb-10 text-muted">Tell us about your business and we&rsquo;ll get back to you.</p>
            <Suspense fallback={<ContactForm />}>
              <ContactFormWithParams />
            </Suspense>
          </Reveal>
        </div>
      </section>
    </>
  );
}
