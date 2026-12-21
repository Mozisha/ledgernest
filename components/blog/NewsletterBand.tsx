import { SubscribeForm } from "./SubscribeForm";

/** Newsletter sign-up: a rounded forest-green card with the email field. */
export function NewsletterBand({ narrow = false, id }: { narrow?: boolean; id?: string }) {
  return (
    <section id={id} aria-label="Newsletter" className={`scroll-mt-28 px-5 ${narrow ? "py-10" : "py-14 md:px-14 md:py-20"}`}>
      <div
        className={`on-dark relative mx-auto overflow-hidden rounded-2xl bg-nest-900 px-6 text-ivory md:px-10 ${
          narrow ? "max-w-[760px] py-9" : "max-w-[820px] py-10 md:py-12"
        }`}
      >
        {/* Soft decoration */}
        <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-ivory/[.06]" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 -left-10 h-48 w-48 rounded-full bg-nest-800/20" />

        <div className="relative mx-auto flex max-w-[560px] flex-col items-center text-center">
          <SubscribeForm variant="dark" placeholder="Your email address" />
          <p className="mb-0 mt-1 font-sans text-[13px] text-ivory/70">Free. No spam. Unsubscribe anytime.</p>
        </div>
      </div>
    </section>
  );
}
