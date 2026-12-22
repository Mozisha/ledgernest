import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import { LegalPage, type LegalSection } from "@/components/LegalPage";
import { site } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Terms of Use",
  description: `The terms that apply when you use the ${site.name} website.`,
  path: "/terms",
  keywords: ["terms of use"],
});

const email = <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a>;

const sections: LegalSection[] = [
  {
    heading: "About these terms",
    body: (
      <p>
        These terms apply to your use of this website, which is run by {site.legalName}. By using the website you agree
        to them. If you do not agree, please do not use the website.
      </p>
    ),
  },
  {
    heading: "General information, not advice",
    body: (
      <p>
        The content on this website, including tax rates, thresholds and deadlines, is general information for small
        businesses in the UK and Ireland. It is not tax, accounting or legal advice for your circumstances, and the rules
        change. Please speak to us before acting on it. We only give advice under a signed engagement with you.
      </p>
    ),
  },
  {
    heading: "Prices and services",
    body: (
      <p>
        Prices and plan details on the website are a guide. The services we provide, and what you pay, are set out in
        the agreement we sign with you after your onboarding call. If anything in that agreement differs from the
        website, the agreement applies.
      </p>
    ),
  },
  {
    heading: "Using the website",
    body: (
      <p>
        You may use the website for your own information. Please do not misuse it, for example by trying to gain
        unauthorised access, introducing viruses or copying its content for commercial use.
      </p>
    ),
  },
  {
    heading: "Our content",
    body: (
      <p>
        The text, design, logos and images on this website belong to us or the people who licensed them to us. Client
        logos and testimonials are shown with permission and remain the property of their owners.
      </p>
    ),
  },
  {
    heading: "Other websites and services",
    body: (
      <p>
        The website links to, and includes features from, other services such as Instagram, Google, Cal.com and
        Tawk.to. We are not responsible for their content or how they handle your information; their own terms and
        policies apply.
      </p>
    ),
  },
  {
    heading: "Our liability",
    body: (
      <p>
        We work to keep the website accurate and available, but we cannot promise it will always be up to date,
        error-free or uninterrupted. As far as the law allows, we are not liable for any loss arising from your use of
        the website or reliance on its content. Nothing in these terms limits liability that cannot be limited by law.
      </p>
    ),
  },
  {
    heading: "Privacy",
    body: (
      <p>
        Our <Link href="/privacy">privacy policy</Link> explains how we handle personal information collected through
        the website.
      </p>
    ),
  },
  {
    heading: "Changes and governing law",
    body: (
      <p>
        We may update these terms from time to time; the date at the top shows when they last changed. These terms are
        governed by the law of England and Wales, and the courts of England and Wales have jurisdiction. Questions? Email{" "}
        {email}.
      </p>
    ),
  },
];

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of Use"
      updated="21 December 2026"
      intro={<p>Please read these terms before using our website.</p>}
      sections={sections}
    />
  );
}
