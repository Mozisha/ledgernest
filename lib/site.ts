/** Business details used across the site. Edit here once and every page picks up the change. */
export const site = {
  name: "LedgerNest",
  legalName: "LedgerNest Tax Advisory Ltd",
  /** Byline on blog posts and the name on admin replies to comments. */
  author: "LedgerNest",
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
  /** The onboarding call on Cal.com (cal.com/ledgernest/10min), embedded on the Book a Session page. */
  booking: { calLink: "ledgernest/10min", url: "https://cal.com/ledgernest/10min" },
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
  companyNumber: null as string | null,
  registeredOffice: "Room 319, 8 Cody Road, London E16 4SR" as string | null,
  founderLinkedIn: null as string | null,
};

export const nav = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Pricing", href: "/pricing" },
  { label: "Blog", href: "/blog" },
  { label: "Contact", href: "/contact" },
] as const;

/** The "Explore" dropdown in the navbar (and the footer's tools list): client upload and the free tools. */
export const explore = [
  { label: "Client upload", href: "/client-upload", text: "Send us receipts and documents through Dext." },
  { label: "Tax deadline checker", href: "/deadline-checker", text: "Your next Self Assessment, company and VAT dates." },
  { label: "VAT threshold checker", href: "/vat-threshold-checker", text: "How close your sales are to registering for VAT." },
  { label: "Self Assessment checklist", href: "/self-assessment-checklist", text: "Every document to gather for your tax return." },
] as const;

/** Dext, where clients send receipts and documents. Nothing is uploaded to or stored on this website. */
export const dext = {
  signIn: "https://app.dext.com/login",
  appStore: "https://apps.apple.com/gb/app/dext-expense-tracker/id418327708",
  googlePlay: "https://play.google.com/store/apps/details?id=com.receiptbank.android&hl=en_GB",
};

export function whatsappLink(message = "Hello LedgerNest, I'd like to book a session.") {
  return `https://wa.me/${site.contact.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
