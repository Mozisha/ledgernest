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
import "./globals.css";



export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} | Bookkeeping, VAT & Tax Advisory for UK & Ireland SMBs`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  applicationName: site.name,
  keywords: [
    "small business bookkeeping UK",
    "VAT returns MTD",
    "Self Assessment accountant",
    "Ireland ROS tax filing",
    "cross-border UK Ireland tax",
    "management accounts",
  ],
  openGraph: {
    type: "website",
    siteName: site.name,
    locale: "en_GB",
    alternateLocale: ["en_IE"],
    title: `${site.name} | Bookkeeping, VAT & Tax Advisory`,
    description: site.description,
    images: [{ url: "/images/hero-meeting.jpg", width: 2400, height: 1600, alt: "Three women talking through plans around a table in a bright office" }],
  },
  twitter: { card: "summary_large_image" },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = {
  themeColor: themeVariables(siteTheme)["--color-nest-950"],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-GB" className={fontVariables} style={themeVariables(siteTheme) as CSSProperties}>
      <body className="flex min-h-dvh flex-col">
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
