import { LogoMark } from "./Logo";

/** An endless strip of names. Pauses on hover; still for visitors who prefer reduced motion. */
export function Marquee({ items, tone = "light" }: { items: string[]; tone?: "light" | "dark" }) {
  // The track slides by half its width, so each half must be wider than any screen to loop seamlessly.
  const repeated = [...items, ...items, ...items, ...items];
  const dark = tone === "dark";
  const fade = dark ? "from-nest-950" : "from-ivory";

  return (
    <div className="relative overflow-hidden py-2">
      <div className={`pointer-events-none absolute inset-y-0 left-0 z-10 w-28 bg-gradient-to-r ${fade} to-transparent`} aria-hidden />
      <div className={`pointer-events-none absolute inset-y-0 right-0 z-10 w-28 bg-gradient-to-l ${fade} to-transparent`} aria-hidden />
      <ul className="flex w-max animate-marquee hover:[animation-play-state:paused] motion-reduce:animate-none">
        {repeated.map((item, i) => (
          <li
            key={i}
            aria-hidden={i >= items.length}
            className={`flex items-center gap-10 px-5 font-display text-[1.6rem] sm:text-[2rem] ${
              dark ? "text-ivory/60" : "text-nest-900/55"
            }`}
          >
            <span>{item}</span>
            <LogoMark className={`h-6 w-6 ${dark ? "text-accent/60" : "text-accent"}`} eye="transparent" />
          </li>
        ))}
      </ul>
    </div>
  );
}
