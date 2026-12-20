import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ButtonLink } from "./Button";

/**
 * Deliberately sparse: one headline, one line, one action. The entrance is CSS only,
 * so the headline shows with the first paint instead of waiting for JavaScript.
 */
export function HomeHero() {
  return (
    <section className="relative isolate flex min-h-[100svh] items-center overflow-hidden bg-nest-950">
      <div className="absolute inset-0 -z-20 animate-hero-zoom">
        <Image
          src="/images/hero-owner.jpg"
          alt="Small business owner smiling and giving a thumbs-up on a video call at his laptop"
          fill
          preload
          fetchPriority="high"
          sizes="100vw"
          className="object-cover object-[68%_center] saturate-[0.65]"
        />
      </div>
      {/* Dark only behind the text on the left, clearing by 60% so the right side of the photo shows untouched. */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-nest-950/95 from-0% via-nest-950/55 via-35% to-transparent to-60%" />
      {/* A light shade at the top keeps the navigation readable. */}
      <div className="absolute inset-x-0 top-0 -z-10 h-40 bg-gradient-to-b from-nest-950/50 to-transparent" />

      <div className="container-x pt-28 pb-20">
        <div className="max-w-[38rem]">
          <h1 className="display animate-fade-up text-[2.5rem] leading-[1.05] text-ivory [--rise:32px] [animation-delay:150ms] sm:text-[3.4rem] lg:text-[4rem]">
            Simple bookkeeping &amp; tax for <em className="text-sheen">small businesses.</em>
          </h1>
          <p className="mt-6 animate-fade-up text-[1.15rem] text-ivory/70 [animation-delay:300ms] sm:text-[1.25rem]">
            From spreadsheet stress to smart solutions.
          </p>
          <div className="mt-10 flex animate-fade-up flex-col items-start gap-6 [animation-delay:450ms] sm:flex-row sm:items-center sm:gap-8">
            <ButtonLink href="/contact" icon={<ArrowRight className="h-4 w-4" />}>
              Book a free 15-min call
            </ButtonLink>
            <Link
              href="/pricing"
              className="group inline-flex items-center gap-2 py-3 text-[0.95rem] text-ivory/80 transition-colors hover:text-accent-light"
            >
              <span className="link-underline">See pricing</span>
              <ArrowRight className="h-4 w-4 transition-transform duration-500 ease-premium group-hover:translate-x-1" aria-hidden />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
