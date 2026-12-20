import { ArrowRight } from "lucide-react";
import { ButtonLink } from "@/components/Button";
import { Bricks } from "@/components/Bricks";

const fourOhFour = [
  "a.a.lll.a.a",
  "a.a.l.l.a.a",
  "aaa.l.l.aaa",
  "..a.l.l...a",
  "..a.lll...a",
];

export default function NotFound() {
  return (
    <section className="relative flex min-h-[85svh] items-center overflow-hidden bg-nest-950 pt-28 sm:pt-32 pb-14 sm:pb-20 text-ivory">
      <div className="container-x text-center">
        <Bricks
          pattern={fourOhFour}
          palette={{ a: "bg-accent", l: "bg-ivory/25" }}
          drop={260}
          stagger={0.03}
          delay={0.2}
          scatter
          label="404"
          className="flex justify-center [--cell:24px] sm:[--cell:32px]"
        />
        <p className="mt-5 text-[0.8rem] text-ivory/40" aria-hidden>
          Go on, give it a tap.
        </p>
        <h1 className="display mt-8 text-[2.6rem] leading-tight sm:text-[3.6rem]">
          This page has <em className="text-sheen">flown the nest.</em>
        </h1>
        <p className="mx-auto mt-6 max-w-md text-ivory/65">
          The page you&rsquo;re looking for doesn&rsquo;t exist or has moved. Let&rsquo;s get you back on the books.
        </p>
        <div className="mt-8 sm:mt-10 flex flex-col justify-center gap-4 sm:flex-row">
          <ButtonLink href="/" icon={<ArrowRight className="h-4 w-4" />}>
            Back to home
          </ButtonLink>
          <ButtonLink href="/services" variant="outline-light">
            View services
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
