import { ArrowRight, MessageCircle } from "lucide-react";
import { ButtonLink } from "./Button";
import { Reveal } from "./Reveal";
import { StackingBlocks } from "./StackingBlocks";
import { whatsappLink } from "@/lib/site";

export function CtaBanner({
  title = (
    <>
      Ready to swap spreadsheet stress for <em className="text-sheen">clear numbers?</em>
    </>
  ),
  text = "A free 10-minute call to understand your business, then pricing that fits your needs.",
}: {
  title?: React.ReactNode;
  text?: string;
}) {
  return (
    <section className="bg-ivory py-14 sm:py-28">
      <div className="container-x">
        <div className="relative overflow-hidden rounded-3xl bg-nest-900 px-5 py-14 text-center [--block:30px] sm:px-12 sm:py-28 sm:[--block:40px] lg:[--block:48px]">
          <StackingBlocks />
          <Reveal className="relative mx-auto max-w-2xl">
            <h2 className="display text-[1.6rem] leading-[1.15] text-ivory sm:text-[2.7rem]">{title}</h2>
            <p className="mx-auto mt-6 max-w-xl text-[1.05rem] leading-relaxed text-ivory/65">{text}</p>
            <div className="mt-8 sm:mt-10 flex flex-col justify-center gap-4 sm:flex-row">
              <ButtonLink href="/contact#book" icon={<ArrowRight className="h-4 w-4" />}>
                Book a session
              </ButtonLink>
              <ButtonLink href={whatsappLink()} external variant="outline-light">
                <MessageCircle className="h-4 w-4" aria-hidden /> WhatsApp us
              </ButtonLink>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
