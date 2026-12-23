import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { PageHero } from "@/components/PageHero";
import { VatChecker } from "@/components/VatChecker";

export const metadata: Metadata = pageMetadata({
  title: "VAT Threshold Checker",
  description:
    "Free VAT threshold checker for UK and Irish small businesses. See how close your sales are to the £90,000 UK or €42,500 / €85,000 Irish thresholds.",
  path: "/vat-threshold-checker",
  image: "/images/vat-compliance-hero.jpg",
  imageAlt: "Small business owner reviewing VAT figures",
  keywords: ["VAT threshold checker", "VAT threshold UK", "£90,000 VAT threshold", "Irish VAT threshold", "do I need to register for VAT"],
});

export default function VatCheckerPage() {
  return (
    <>
      <PageHero
        title={
          <>
            Do you need to register for <em>VAT?</em>
          </>
        }
        intro="Check how close your sales are to the UK or Irish VAT threshold, and get a reminder to check again each quarter."
        image="/images/vat-compliance-hero.jpg"
        imageAlt="Small business owner reviewing VAT figures"
      />
      <section className="py-16 sm:py-24">
        <div className="container-x">
          <VatChecker />
        </div>
      </section>
    </>
  );
}
