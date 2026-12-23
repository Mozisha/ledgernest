import { BannerSpace } from "@/components/BannerSpace";
import type { ReactNode } from "react";

export type LegalSection = { heading: string; body: ReactNode };

/** A plain, readable layout for the policy pages: a dark header band, then numbered sections. */
export function LegalPage({ title, updated, intro, sections }: { title: string; updated: string; intro: ReactNode; sections: LegalSection[] }) {
  return (
    <>
      <section className="bg-nest-950 pt-32 pb-14 text-ivory sm:pt-40 sm:pb-20">
        <BannerSpace />
        <div className="container-x max-w-3xl">
          <h1 className="display text-[2.4rem] leading-tight sm:text-[3.4rem]">{title}</h1>
          <p className="mt-4 text-[0.9rem] text-ivory/55">Last updated {updated}</p>
        </div>
      </section>
      <section className="py-14 sm:py-24">
        <div className="container-x max-w-3xl">
          <div className="text-[1.05rem] leading-relaxed text-nest-900">{intro}</div>
          <ol className="mt-12 space-y-10">
            {sections.map((s, i) => (
              <li key={s.heading} id={s.heading.toLowerCase().replace(/[^a-z]+/g, "-")}>
                <h2 className="display text-[1.35rem] text-nest-900 sm:text-[1.6rem]">
                  <span className="mr-3 text-accent-deep">{i + 1}.</span>
                  {s.heading}
                </h2>
                <div className="mt-4 space-y-4 text-[1rem] leading-relaxed text-muted [&_a]:text-nest-900 [&_a]:underline [&_strong]:text-nest-900 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">
                  {s.body}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
