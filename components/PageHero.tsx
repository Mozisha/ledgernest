import { BannerSpace } from "./BannerSpace";
import Image from "next/image";
import { Children, Fragment, isValidElement, type CSSProperties, type ReactElement, type ReactNode } from "react";

/**
 * Splits a headline into words that each drop into place like a brick, one after another (CSS only, so the
 * headline still shows with the first paint). A highlighted phrase (<em>) keeps its styling on every word.
 */
function brickWords(title: ReactNode, start = 0.2, step = 0.07) {
  let n = 0;
  const word = (content: ReactNode, key: string) => (
    <span key={key} className="brick-word" style={{ "--d": `${(start + n++ * step).toFixed(2)}s` } as CSSProperties}>
      {content}
    </span>
  );
  const split = (text: string, wrap: (w: string) => ReactNode, key: string) =>
    text.split(/(\s+)/).map((part, i) => (/^\s+$/.test(part) || !part ? part : word(wrap(part), `${key}-${i}`)));

  const walk = (node: ReactNode, path: string): ReactNode[] =>
    Children.toArray(node).flatMap<ReactNode>((child, c) => {
      if (typeof child === "string") return split(child, (w) => w, `${path}t${c}`);
      const el = child as ReactElement<{ className?: string; children?: ReactNode }>;
      // Headlines usually arrive wrapped in <>...</>: look inside.
      if (isValidElement(el) && el.type === Fragment) return walk(el.props.children, `${path}f${c}`);
      if (isValidElement(el) && typeof el.props.children === "string") {
        const Tag = el.type as "em";
        return split(el.props.children, (w) => <Tag className={el.props.className}>{w}</Tag>, `${path}e${c}`);
      }
      return [child];
    });
  return walk(title, "");
}

/** The dark, photographic header for inner pages. CSS-only entrance, so it shows with the first paint. */
export function PageHero({
  title,
  intro,
  image,
  imageAlt,
  children,
}: {
  title: ReactNode;
  intro?: ReactNode;
  image: string;
  imageAlt: string;
  children?: ReactNode;
}) {
  return (
    <section className="relative isolate overflow-hidden bg-nest-950">
      <div className="absolute inset-0 -z-20 animate-hero-zoom">
        <Image src={image} alt={imageAlt} fill preload fetchPriority="high" sizes="100vw" className="object-cover" />
      </div>
      {/* Phones: the headline spans the width, so an even tint keeps it readable. */}
      <div className="absolute inset-0 -z-10 bg-nest-950/65 md:hidden" />
      {/* Wider screens: dark only behind the text on the left, clearing by 75% so the right of the photo shows untouched (as on the home hero). */}
      <div className="absolute inset-0 -z-10 hidden bg-gradient-to-r from-nest-950/95 from-0% via-nest-950/70 via-45% to-transparent to-75% md:block" />
      {/* A light shade at the top keeps the navigation readable. */}
      <div className="absolute inset-x-0 top-0 -z-10 h-40 bg-gradient-to-b from-nest-950/50 to-transparent" />

      <div className="container-x pt-36 pb-14 sm:pt-52 sm:pb-28">
        <BannerSpace />
        <div className="max-w-3xl">
          <h1 className="display text-[1.85rem] leading-[1.1] text-ivory sm:text-[3.1rem] lg:text-[3.6rem]">
            {brickWords(title)}
          </h1>
          {intro && (
            <p className="mt-5 max-w-2xl animate-fade-up text-[1rem] sm:mt-7 leading-relaxed text-ivory/70 [animation-delay:350ms] sm:text-[1.18rem]">
              {intro}
            </p>
          )}
          {children && <div className="mt-8 sm:mt-10 animate-fade-up [animation-delay:500ms]">{children}</div>}
        </div>
      </div>
    </section>
  );
}
