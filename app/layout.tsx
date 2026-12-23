import type { Metadata, Viewport } from "next";
import type { CSSProperties } from "react";
import { fontVariables } from "@/lib/fonts";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { TawkChat } from "@/components/TawkChat";
import { SiteChrome } from "@/components/SiteChrome";
import { NewsletterPopup } from "@/components/NewsletterPopup";
import { DevThemePicker } from "@/components/DevThemePicker";
import { themeVariables } from "@/lib/theme";
import { siteTheme } from "@/lib/site-theme";
import { site } from "@/lib/site";
import { businessSchema, pageMetadata, websiteSchema } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import "./globals.css";



const homeMeta = pageMetadata({
  socialTitle: `${site.name} | Bookkeeping, VAT & Tax Advisory`,
  description: site.description,
  path: "/",
  imageAlt: "Three women talking through plans around a table in a bright office",
  keywords: [
    "small business bookkeeping UK",
    "VAT returns MTD",
    "Self Assessment accountant",
    "Ireland ROS tax filing",
    "cross-border UK Ireland tax",
    "management accounts",
    "accountant London",
  ],
});

export const metadata: Metadata = {
  ...homeMeta,
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} | Bookkeeping, VAT & Tax Advisory for UK & Irish Small Businesses`,
    template: `%s | ${site.name}`,
  },
  applicationName: site.name,
  authors: [{ name: site.legalName, url: site.url }],
  creator: site.legalName,
  publisher: site.legalName,
  category: "Accounting and tax services",
  formatDetection: { telephone: false, email: false, address: false },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
};

export const viewport: Viewport = {
  themeColor: themeVariables(siteTheme)["--color-nest-950"],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-GB" className={fontVariables} style={themeVariables(siteTheme) as CSSProperties}>
      <body className="flex min-h-dvh flex-col">
        <JsonLd data={[businessSchema(), websiteSchema()]} />
        <a
          href="#main"
          className="sr-only z-[60] rounded-full bg-accent px-4 py-2 text-sm font-semibold text-nest-950 focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Skip to content
        </a>
        <SiteChrome>
          <Navbar />
        </SiteChrome>
        <main id="main" className="flex-1">
          {children}
        </main>
        <SiteChrome>
          <Footer />
          <TawkChat />
          <NewsletterPopup />
        </SiteChrome>
        {process.env.NODE_ENV === "development" && <DevThemePicker saved={siteTheme} />}
      </body>
    </html>
  );
}
