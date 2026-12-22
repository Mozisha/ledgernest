import type { Metadata } from "next";
import { site } from "@/lib/site";
import { annualOffer, oneOffFiling, plans } from "@/lib/pricing";
import type { Service } from "@/lib/services";

/**
 * Search and sharing helpers: one place for each page's title, description, keywords and link preview, and for
 * the structured data (schema.org JSON-LD) that tells Google the business's name, address and phone (NAP),
 * services, prices and FAQs.
 */

/** Phone in international format, from the WhatsApp number (447… → +447…). */
export const phone = `+${site.contact.whatsappNumber}`;

/** The registered office split into schema.org's address parts. Keep in step with site.registeredOffice. */
export const postalAddress = {
  "@type": "PostalAddress",
  streetAddress: "Room 319, 8 Cody Road",
  addressLocality: "London",
  postalCode: "E16 4SR",
  addressRegion: "Greater London",
  addressCountry: "GB",
} as const;

/** Keywords shared by every page; each page adds its own in front. */
const baseKeywords = [
  "LedgerNest",
  "small business accountant UK",
  "small business accountant Ireland",
  "bookkeeping services",
  "tax advisory",
];

const abs = (path: string) => (path.startsWith("http") ? path : `${site.url}${path}`);

/**
 * The link-preview version of an image: 1200×630 and small enough for WhatsApp (see app/og/route.ts).
 * Works for the site's own photos (/images/…) and for blog cover uploads.
 */
export const shareImage = (src: string) => `/og?src=${encodeURIComponent(src)}`;

/**
 * Metadata for a page: title, description, canonical link, keywords and a full link preview. The preview is set
 * in full on every page because Next.js replaces (does not merge) the layout's openGraph when a page sets its own.
 */
export function pageMetadata(p: {
  title?: string;
  /** Title for link previews and search results when it should differ from the tab title. */
  socialTitle?: string;
  description: string;
  path: string;
  keywords?: string[];
  image?: string;
  imageAlt?: string;
  type?: "website" | "article";
  noindex?: boolean;
}): Metadata {
  const image = shareImage(p.image ?? "/images/hero-meeting.jpg");
  const socialTitle = p.socialTitle ?? (p.title ? `${p.title} | ${site.name}` : `${site.name} | ${site.tagline}`);
  return {
    ...(p.title ? { title: p.title } : {}),
    description: p.description,
    keywords: [...(p.keywords ?? []), ...baseKeywords],
    alternates: { canonical: p.path },
    openGraph: {
      type: p.type ?? "website",
      siteName: site.name,
      locale: "en_GB",
      alternateLocale: ["en_IE"],
      url: p.path,
      title: socialTitle,
      description: p.description,
      images: [{ url: image, width: 1200, height: 630, type: "image/jpeg", alt: p.imageAlt ?? site.name }],
    },
    twitter: { card: "summary_large_image", title: socialTitle, description: p.description, images: [image] },
    ...(p.noindex ? { robots: { index: false, follow: true } } : {}),
  };
}

/* ---------- Structured data (JSON-LD) ---------- */

export const ids = {
  business: `${site.url}/#business`,
  website: `${site.url}/#website`,
};

/** The business itself: name, address, phone, email, area served and social profiles. On every page. */
export function businessSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "AccountingService",
    "@id": ids.business,
    name: site.name,
    legalName: site.legalName,
    alternateName: `${site.name} Tax Advisory`,
    slogan: site.tagline,
    description: site.description,
    url: site.url,
    logo: abs("/images/logo-gold.png"),
    image: abs("/images/hero-meeting.jpg"),
    email: site.contact.email,
    telephone: phone,
    address: postalAddress,
    areaServed: [
      { "@type": "Country", name: "United Kingdom" },
      { "@type": "Country", name: "Ireland" },
    ],
    foundingDate: String(site.founded),
    priceRange: `£${Math.min(...plans.map((p) => p.price))}–£${Math.max(...plans.map((p) => p.price))} per month`,
    currenciesAccepted: "GBP",
    knowsAbout: ["Bookkeeping", "VAT", "Making Tax Digital", "Self Assessment", "Corporation Tax", "Revenue ROS", "Management accounts"],
    sameAs: site.social.map((s) => s.href),
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer service",
      telephone: phone,
      email: site.contact.email,
      areaServed: ["GB", "IE"],
      availableLanguage: "English",
    },
    ...(site.companyNumber ? { identifier: { "@type": "PropertyValue", propertyID: "Companies House", value: site.companyNumber } } : {}),
  };
}

export function websiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": ids.website,
    name: site.name,
    url: site.url,
    inLanguage: "en-GB",
    publisher: { "@id": ids.business },
    potentialAction: {
      "@type": "SearchAction",
      target: { "@type": "EntryPoint", urlTemplate: `${site.url}/blog?q={search_term_string}` },
      "query-input": "required name=search_term_string",
    },
  };
}

/** Breadcrumb trail, e.g. [["Services", "/services"], ["Bookkeeping", "/services/bookkeeping"]]. Home is added. */
export function breadcrumbSchema(trail: [string, string][]) {
  const items: [string, string][] = [["Home", "/"], ...trail];
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: abs(path) })),
  };
}

/** A page type (AboutPage, ContactPage, CollectionPage …) tied to the website and business. */
export function webPageSchema(type: string, p: { name: string; description: string; path: string }) {
  return {
    "@context": "https://schema.org",
    "@type": type,
    name: p.name,
    description: p.description,
    url: abs(p.path),
    inLanguage: "en-GB",
    isPartOf: { "@id": ids.website },
    about: { "@id": ids.business },
  };
}

/** Lowest monthly or one-off price in a service's "From £150 a month" line. */
function fromPrice(s: Service) {
  const n = s.pricing.from.match(/£([\d,]+)/);
  return n ? Number(n[1].replace(/,/g, "")) : null;
}

export function serviceSchema(s: Service) {
  const price = fromPrice(s);
  const monthly = /month/i.test(s.pricing.from);
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: s.title,
    serviceType: s.title,
    description: s.intro,
    url: abs(`/services/${s.slug}`),
    image: abs(s.images.hero),
    provider: { "@id": ids.business },
    areaServed: [
      { "@type": "Country", name: "United Kingdom" },
      { "@type": "Country", name: "Ireland" },
    ],
    audience: { "@type": "BusinessAudience", audienceType: s.audience.map((a) => a.title).join(", ") },
    ...(price
      ? {
          offers: {
            "@type": "Offer",
            url: abs("/pricing"),
            priceCurrency: "GBP",
            price,
            description: s.pricing.from,
            ...(monthly
              ? { priceSpecification: { "@type": "UnitPriceSpecification", price, priceCurrency: "GBP", unitText: "MONTH" } }
              : {}),
          },
        }
      : {}),
  };
}

export function faqSchema(faqs: { question: string; answer: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };
}

/** The monthly plans and the one-off filing, as a catalogue of offers. */
export function pricingSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "OfferCatalog",
    name: `${site.name} pricing`,
    url: abs("/pricing"),
    description: annualOffer.text,
    itemListElement: [
      ...plans.map((p) => ({
        "@type": "Offer",
        name: `${p.name} plan`,
        description: `${p.fit} ${p.features.join(". ")}. ${p.fairUse}`,
        price: p.price,
        priceCurrency: "GBP",
        url: abs("/pricing"),
        seller: { "@id": ids.business },
        priceSpecification: { "@type": "UnitPriceSpecification", price: p.price, priceCurrency: "GBP", unitText: "MONTH" },
      })),
      {
        "@type": "Offer",
        name: "One-off tax filing",
        description: `${oneOffFiling.text} ${oneOffFiling.note}`,
        price: oneOffFiling.price,
        priceCurrency: "GBP",
        url: abs("/pricing"),
        seller: { "@id": ids.business },
      },
    ],
  };
}

/** Keywords for each service page, by slug. */
export const serviceKeywords: Record<string, string[]> = {
  bookkeeping: ["bookkeeping services UK", "small business bookkeeper", "Xero bookkeeping", "QuickBooks bookkeeping", "bank reconciliation", "bookkeeping Ireland"],
  "tax-filing": ["Self Assessment accountant", "Corporation Tax return CT600", "tax return filing UK", "Revenue ROS Form 11", "CT1 filing Ireland", "tax preparation small business"],
  "vat-compliance": ["VAT registration", "VAT returns", "Making Tax Digital VAT", "MTD for VAT", "VAT accountant UK", "Irish VAT returns"],
  "financial-reporting": ["management accounts", "cash flow forecasting", "financial reporting small business", "profit and loss report", "KPI dashboard", "monthly management accounts"],
};

/** Search-result descriptions for each service page, kept under about 155 characters so Google shows them whole. */
export const serviceDescriptions: Record<string, string> = {
  bookkeeping:
    "Bookkeeping for UK and Irish small businesses: bank feeds, receipts and reconciliations in Xero, QuickBooks or Sage. From £150 a month.",
  "tax-filing":
    "Self Assessment, Corporation Tax (CT600) and Irish ROS returns prepared and filed on time for small businesses. One-off filing from £250.",
  "vat-compliance":
    "VAT registration, quarterly Making Tax Digital returns and Irish VAT compliance for small businesses, handled end to end. From £325 a month.",
  "financial-reporting":
    "Monthly management accounts, cash-flow forecasts and KPI reports that show small business owners where they stand. From £150 a month.",
};
