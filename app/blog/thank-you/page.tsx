import { BannerSpace } from "@/components/BannerSpace";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Thank you",
  robots: { index: false },
};

// Confirmation page for the email provider to redirect to after double opt-in.
export default function ThankYou() {
  return (
    <main className="on-dark bg-nest-950 px-5 pb-20 pt-36 text-ivory md:px-14 md:pb-28 md:pt-44">
      <BannerSpace />
      <div className="mx-auto max-w-[760px]">
        <h1 className="mb-5 mt-0 font-display text-[32px] font-semibold leading-[1.1] md:text-[48px]">
          You&rsquo;re subscribed.
        </h1>
        <p className="mb-8 mt-0 text-[17px] text-ivory/70 md:text-[18px]">The next article will arrive in your inbox.</p>
        <Link href="/blog" className="inline-flex min-h-12 items-center bg-ivory px-6 font-sans text-[15px] font-semibold text-ink hover:no-underline rounded-lg">
          Read the blog
        </Link>
      </div>
    </main>
  );
}
