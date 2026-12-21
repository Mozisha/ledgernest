/** Business details used across the site. Edit here once and every page picks up the change. */
export const site = {
  name: "LedgerNest",
  legalName: "LedgerNest Tax Advisory Ltd",
  tagline: "Your Small Business Tax Partner",
  description:
    "Bookkeeping, VAT compliance and tax advisory for small businesses, freelancers and founders across the UK and Ireland.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.ledgernest.co.uk",
  founded: 2025,
  contact: {
    email: "info@ledgernest.co.uk",
    whatsappDisplay: "+44 7512 799073",
    whatsappNumber: "447512799073",
  },
  /** The onboarding call on Cal.com (cal.com/ledgernest/30min), embedded on the Book a Session page. */
  booking: { calLink: "ledgernest/30min", url: "https://cal.com/ledgernest/30min" },
  /** Tawk.to live chat (from the embed code: embed.tawk.to/<property>/<widget>), shown on every page. */
  chat: { tawkPropertyId: "68460d67801a6d190bef49cf", tawkWidgetId: "1it8q8nou" },
  social: [
    { label: "Facebook", href: "https://www.facebook.com/share/1BkqoYH2ea/?mibextid=wwXIfr" },
    { label: "Instagram", href: "https://www.instagram.com/ledgernest_tax_advisory" },
    { label: "TikTok", href: "https://www.tiktok.com/@ledgernest_" },
  ],
  // Still to come from the client: leave null and the footer leaves the line out.
  /**
   * The Google Business Profile links behind the "Google reviews" buttons (home page and contact page).
   * readUrl: the profile on Google Maps. writeUrl: the "Ask for reviews" link from the profile (g.page/r/…/review).
   * Leave null and the buttons are left out.
   */
  googleReviews: null as { readUrl: string; writeUrl: string } | null,
  /**
   * The Behold.so JSON feed id behind the Instagram strip on the home page (the part after feeds.behold.so/).
   * Make a free Behold account, connect the client's Instagram, add a JSON feed and paste its id here.
   * Leave null and the strip is left out.
   */
  instagramFeedId: null as string | null,
  companyNumber: null as string | null,
  registeredOffice: "Room 319, 8 Cody Road, London E16 4SR" as string | null,
  founderLinkedIn: null as string | null,
};

export const nav = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/services" },
  { label: "Pricing", href: "/pricing" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
] as const;

export const software = ["Xero", "QuickBooks", "Sage", "FreeAgent", "Dext", "HMRC MTD", "Revenue ROS"];

export function whatsappLink(message = "Hello LedgerNest, I'd like to book a session.") {
  return `https://wa.me/${site.contact.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
