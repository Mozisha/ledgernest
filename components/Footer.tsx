import Link from "next/link";
import { ArrowUpRight, Mail, MessageCircle } from "lucide-react";
import { Logo } from "./Logo";
import { FooterWordmark } from "./FooterWordmark";
import { nav, site, whatsappLink } from "@/lib/site";
import { services } from "@/lib/services";

/** Cached so the footer stays part of the static shell; the year refreshes whenever the cache does. */
async function currentYear() {
  "use cache";
  return new Date().getFullYear();
}

export async function Footer() {
  const year = await currentYear();
  const heading = "text-[0.75rem] font-semibold tracking-[0.24em] text-accent/80 uppercase";
  const link = "inline-block py-1.5 text-[0.95rem] text-ivory/70 transition-colors hover:text-ivory";

  return (
    <footer className="overflow-hidden bg-nest-950 text-ivory print:hidden">
      <div className="container-x pt-16 sm:pt-24 pb-10">
        <div className="grid grid-cols-2 gap-x-6 gap-y-14 border-b border-ivory/10 pb-16 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          <div className="col-span-2 max-w-sm lg:col-span-1">
            <Logo tone="light" />
            <p className="mt-6 text-[0.95rem] leading-relaxed text-ivory/60">
              Bookkeeping, VAT compliance and tax advisory built for ambitious small businesses across the UK
              &amp; Ireland.
            </p>
            <ul className="mt-8 flex gap-2">
              {site.social.map((s) => (
                <li key={s.label}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex h-10 items-center rounded-full border border-ivory/15 px-4 text-[0.8rem] text-ivory/70 transition-all duration-500 ease-premium hover:border-accent hover:text-accent-light"
                  >
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className={heading}>Explore</p>
            <ul className="mt-5 space-y-1">
              {nav.map((n) => (
                <li key={n.href}>
                  <Link href={n.href} className={link}>
                    <span className="link-underline">{n.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className={heading}>Services</p>
            <ul className="mt-5 space-y-1">
              {services.map((s) => (
                <li key={s.slug}>
                  <Link href={`/services/${s.slug}`} className={link}>
                    <span className="link-underline">{s.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <p className={`${heading} mt-10`}>Free tools</p>
            <ul className="mt-5 space-y-1">
              {[
                { href: "/deadline-checker", label: "Tax deadline checker" },
                { href: "/vat-threshold-checker", label: "VAT threshold checker" },
                { href: "/self-assessment-checklist", label: "Self Assessment checklist" },
              ].map((t) => (
                <li key={t.href}>
                  <Link href={t.href} className={link}>
                    <span className="link-underline">{t.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="col-span-2 lg:col-span-1">
            <p className={heading}>Get in touch</p>
            <ul className="mt-6 space-y-4">
              <li>
                <a href={`mailto:${site.contact.email}`} className="group flex items-center gap-3 text-ivory/80 hover:text-ivory">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-ivory/5 text-accent-light transition-colors group-hover:bg-accent group-hover:text-nest-950">
                    <Mail className="h-4 w-4" aria-hidden />
                  </span>
                  {site.contact.email}
                </a>
              </li>
              <li>
                <a
                  href={whatsappLink()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center gap-3 text-ivory/80 hover:text-ivory"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-ivory/5 text-accent-light transition-colors group-hover:bg-accent group-hover:text-nest-950">
                    <MessageCircle className="h-4 w-4" aria-hidden />
                  </span>
                  WhatsApp {site.contact.whatsappDisplay}
                </a>
              </li>
            </ul>
            <Link
              href="/contact#book"
              className="mt-6 inline-flex items-center gap-2 py-2 text-[0.9rem] text-accent-light hover:text-accent"
            >
              Book a session <ArrowUpRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
        </div>

        <div className="pt-12 pb-4" title="Click me">
          <FooterWordmark />
        </div>

        <div className="flex flex-col gap-3 border-t border-ivory/10 pt-8 text-[0.8rem] text-ivory/45 md:flex-row md:items-center md:justify-between">
          <p>
            © {year} {site.legalName}.
            {site.companyNumber && <> Registered in England &amp; Wales, company no. {site.companyNumber}.</>}
            {site.registeredOffice && <> Registered office: {site.registeredOffice}.</>}
          </p>
          <ul className="flex flex-wrap gap-x-6 gap-y-2">
            <li>
              <Link href="/privacy" className="hover:text-ivory">
                Privacy policy
              </Link>
            </li>
            <li>
              <Link href="/terms" className="hover:text-ivory">
                Terms of use
              </Link>
            </li>
            <li>Serving small businesses across the UK &amp; Ireland.</li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
