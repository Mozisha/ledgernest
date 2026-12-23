import type { Metadata } from "next";
import { ArrowUpRight, Camera, Mail, MessageCircle, Send, Smartphone } from "lucide-react";
import { pageMetadata } from "@/lib/seo";
import { PageHero } from "@/components/PageHero";
import { buttonClass } from "@/components/Button";
import { dext, site, whatsappLink } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Send Us Your Receipts",
  description:
    "LedgerNest clients: send receipts and documents through the Dext app or by email. Sign in to Dext, download the app, or ask us for help on WhatsApp.",
  path: "/client-upload",
  image: "/images/bookkeeping-hero.jpg",
  imageAlt: "Organised bookkeeping on a desk",
  keywords: ["client upload", "send receipts", "Dext"],
});

const steps = [
  { icon: Smartphone, title: "Open the Dext app", text: "Sign in with the email address we invited you with." },
  { icon: Camera, title: "Photograph the receipt", text: "Lay it flat in good light so the whole receipt is in the frame." },
  { icon: Send, title: "Submit it", text: "Tap submit. It comes straight to us to check and add to your books." },
];

const external = { target: "_blank", rel: "noopener noreferrer" } as const;

export default function ClientUploadPage() {
  return (
    <>
      <PageHero
        title={
          <>
            Send us your <em>receipts.</em>
          </>
        }
        intro="For LedgerNest clients: send receipts, invoices and bills through Dext, our secure document app, or by email."
        image="/images/bookkeeping-hero.jpg"
        imageAlt="Organised bookkeeping on a desk"
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <a href={dext.signIn} {...external} className={buttonClass("accent")}>
            Sign in to Dext <ArrowUpRight className="h-4 w-4" aria-hidden />
          </a>
          <a href={whatsappLink("Hello LedgerNest, I need help sending my receipts.")} {...external} className={buttonClass("outline-light")}>
            <MessageCircle className="h-4 w-4" aria-hidden /> Need help?
          </a>
        </div>
      </PageHero>

      <section className="py-16 sm:py-24">
        <div className="container-x">
          <h2 className="display text-[1.6rem] text-nest-900 sm:text-[2.2rem]">Three steps with the Dext app</h2>
          <ol className="mt-10 grid gap-5 md:grid-cols-3">
            {steps.map((s, i) => (
              <li key={s.title} className="rounded-3xl border border-line bg-white p-7 sm:p-8">
                <div className="flex items-center gap-3">
                  <span className="grid h-11 w-11 place-items-center rounded-full bg-nest-900 text-ivory">
                    <s.icon className="h-5 w-5" aria-hidden />
                  </span>
                  <span className="text-[0.8rem] tracking-[0.18em] text-muted uppercase">Step {i + 1}</span>
                </div>
                <h3 className="display mt-5 text-[1.25rem] text-nest-900">{s.title}</h3>
                <p className="mt-2 text-muted">{s.text}</p>
              </li>
            ))}
          </ol>

          <div className="mt-14 grid gap-5 lg:grid-cols-2">
            <div className="rounded-3xl bg-nest-950 p-8 text-ivory sm:p-10">
              <h2 className="display text-[1.4rem]">Get the Dext app</h2>
              <p className="mt-2 text-ivory/75">Free for our clients. Install it, then sign in with the email we invited.</p>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <a href={dext.appStore} {...external} className={buttonClass("light")}>
                  Download for iPhone <ArrowUpRight className="h-4 w-4" aria-hidden />
                </a>
                <a href={dext.googlePlay} {...external} className={buttonClass("outline-light")}>
                  Download for Android <ArrowUpRight className="h-4 w-4" aria-hidden />
                </a>
              </div>
            </div>

            <div className="rounded-3xl border border-line bg-white p-8 sm:p-10">
              <Mail className="h-6 w-6 text-nest-800" aria-hidden />
              <h2 className="display mt-4 text-[1.4rem] text-nest-900">Prefer email?</h2>
              <p className="mt-2 text-muted">
                Forward invoices and PDFs to your personal Dext email address, which we send you when you join. You can
                also email documents to us at{" "}
                <a href={`mailto:${site.contact.email}`} className="text-nest-900 underline underline-offset-4">
                  {site.contact.email}
                </a>
                .
              </p>
            </div>
          </div>

          <div className="mt-14 flex flex-col items-start justify-between gap-5 rounded-3xl border border-line p-8 sm:flex-row sm:items-center sm:p-10">
            <div>
              <h2 className="display text-[1.4rem] text-nest-900">Need help?</h2>
              <p className="mt-1 text-muted">Not received your Dext invite, or stuck on a step? Message us.</p>
            </div>
            <a href={whatsappLink("Hello LedgerNest, I need help sending my receipts.")} {...external} className={buttonClass("dark")}>
              <MessageCircle className="h-4 w-4" aria-hidden /> WhatsApp us
            </a>
          </div>

          <p className="mt-10 max-w-2xl text-[0.85rem] leading-relaxed text-muted">
            This website doesn&rsquo;t receive or store your documents. They go to Dext or to our email, and nowhere
            else. Please don&rsquo;t send bank passwords or ID documents by WhatsApp.
          </p>
        </div>
      </section>
    </>
  );
}
