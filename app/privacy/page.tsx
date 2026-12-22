import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import { LegalPage, type LegalSection } from "@/components/LegalPage";
import { site } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Privacy Policy",
  description: `How ${site.legalName} collects, uses and protects your personal information.`,
  path: "/privacy",
  keywords: ["privacy policy", "UK GDPR"],
});

const email = <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a>;

const sections: LegalSection[] = [
  {
    heading: "Who we are",
    body: (
      <p>
        {site.legalName} (&ldquo;LedgerNest&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;) is the controller of the personal
        information described in this policy.
        {site.companyNumber && <> We are registered in England &amp; Wales, company number {site.companyNumber}.</>}
        {site.registeredOffice && <> Our registered office is {site.registeredOffice}.</>} You can contact us about
        anything in this policy at {email}.
      </p>
    ),
  },
  {
    heading: "What this policy covers",
    body: (
      <p>
        This policy explains how we handle personal information when you visit our website, chat with us, book a call or
        contact us by email or WhatsApp. If you become a client, the information we handle to provide our accounting and
        tax services is also covered by your engagement letter.
      </p>
    ),
  },
  {
    heading: "Information we collect",
    body: (
      <ul>
        <li>
          <strong>Live chat:</strong> the messages you send, any name, email or phone number you give us, and technical
          details such as your IP address, browser and the pages you viewed.
        </li>
        <li>
          <strong>Booking a call:</strong> your name, email address, the time you choose and anything you add to the
          booking.
        </li>
        <li>
          <strong>Our newsletter and free checklist:</strong> your email address and, if you give it, your first name.
        </li>
        <li>
          <strong>Blog comments:</strong> your name, email address and comment. Your name and comment are shown
          publicly once approved; your email address never is. We also keep a scrambled version of your IP address
          for a short time to stop spam.
        </li>
        <li>
          <strong>Email and WhatsApp:</strong> your contact details and whatever you choose to tell us.
        </li>
        <li>
          <strong>Website visits:</strong> standard technical information your browser sends, such as your IP address,
          device and browser type, kept in our hosting provider&rsquo;s logs.
        </li>
      </ul>
    ),
  },
  {
    heading: "How we use it, and our lawful basis",
    body: (
      <ul>
        <li>
          To reply to your enquiries and arrange calls, because you have asked us to and as a step towards entering into
          a contract with you.
        </li>
        <li>To provide our services once you are a client, under our contract with you.</li>
        <li>To meet our legal and regulatory duties, including anti-money laundering checks and keeping records.</li>
        <li>
          To keep our website working and secure, and to improve it, which is in our legitimate interests.
        </li>
        <li>
          To send our newsletter and deadline reminders, because you asked for them (including when you get our free
          checklist). Every email has an unsubscribe link, and you can ask us to
          remove you at any time.
        </li>
      </ul>
    ),
  },
  {
    heading: "Who we share it with",
    body: (
      <>
        <p>We never sell your information. We share it only with services that help us run our business:</p>
        <ul>
          <li>
            <strong>Tawk.to</strong>, which runs our live chat.
          </li>
          <li>
            <strong>Cal.com</strong>, which runs our booking calendar.
          </li>
          <li>
            <strong>Mailchimp</strong>, which stores our newsletter list and sends the emails.
          </li>
          <li>
            <strong>Neon</strong> and <strong>Vercel</strong>, which store our blog and its comments.
          </li>
          <li>Our website hosting provider and our email and accounting software providers.</li>
        </ul>
        <p>
          We may also share information where the law requires it, for example with HMRC, the Irish Revenue
          Commissioners or other authorities.
        </p>
        <p>
          Some of these providers may process information outside the UK and European Economic Area. Where they do, we
          rely on safeguards such as adequacy decisions or standard contractual clauses.
        </p>
      </>
    ),
  },
  {
    heading: "Cookies",
    body: (
      <p>
        Our website does not use advertising or analytics cookies. The live chat and booking calendar set their own
        cookies so they can work, for example to remember your chat when you move between pages.
      </p>
    ),
  },
  {
    heading: "How long we keep it",
    body: (
      <p>
        If you contact us but do not become a client, we keep your enquiry for up to 12 months. Client records are kept
        for as long as the law requires: generally six years after our engagement ends in the UK, and six years in
        Ireland.
      </p>
    ),
  },
  {
    heading: "Your rights",
    body: (
      <>
        <p>
          Under UK and EU data protection law you can ask to see the information we hold about you, have it corrected or
          deleted, restrict or object to how we use it, and receive a copy to take elsewhere. To make a request, email{" "}
          {email}. We will reply within one month.
        </p>
        <p>
          If you are unhappy with how we have handled your information, please tell us first. You can also complain to
          the Information Commissioner&rsquo;s Office (<a href="https://ico.org.uk" target="_blank" rel="noopener noreferrer">ico.org.uk</a>) in the
          UK or the Data Protection Commission (
          <a href="https://www.dataprotection.ie" target="_blank" rel="noopener noreferrer">dataprotection.ie</a>) in
          Ireland.
        </p>
      </>
    ),
  },
  {
    heading: "Changes to this policy",
    body: (
      <p>
        We may update this policy from time to time. The date at the top shows when it last changed. See also our{" "}
        <Link href="/terms">terms of use</Link>.
      </p>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      updated="21 December 2026"
      intro={<p>Your privacy matters to us. This policy explains what information we collect, why, and the choices you have.</p>}
      sections={sections}
    />
  );
}
