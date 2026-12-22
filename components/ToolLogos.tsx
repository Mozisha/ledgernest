import Image from "next/image";

/** The accounting software logos: from the client's live site, plus Sage's wordmark (via Simple Icons). */
const tools = [
  { name: "Xero", src: "/images/tool-xero.webp" },
  { name: "QuickBooks", src: "/images/tool-quickbooks.webp" },
  { name: "Sage", src: "/images/tool-sage.png" },
  { name: "FreshBooks", src: "/images/tool-freshbooks.webp" },
  { name: "Zoho Books", src: "/images/tool-zoho.webp" },
  { name: "MYOB", src: "/images/tool-myob.webp" },
];

/**
 * An endless strip of logo tiles that pauses on hover. Logos sit slightly muted and come
 * to full colour under the cursor. Still for visitors who prefer reduced motion.
 */
export function ToolLogos() {
  // The track slides by half its width, so each half must be wider than any screen to loop seamlessly.
  const repeated = [...tools, ...tools, ...tools, ...tools];
  return (
    <div className="relative overflow-hidden py-3">
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-5 bg-gradient-to-r from-ivory to-transparent sm:w-32" aria-hidden />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-5 bg-gradient-to-l from-ivory to-transparent sm:w-32" aria-hidden />
      <ul className="flex w-max animate-marquee gap-3 px-1.5 hover:[animation-play-state:paused] motion-reduce:animate-none sm:gap-6">
        {repeated.map((t, i) => (
          <li
            key={i}
            aria-hidden={i >= tools.length}
            className="group relative h-[5.5rem] w-[calc(50vw-1.8rem)] shrink-0 rounded-2xl border border-nest-900/10 bg-white shadow-[0_12px_30px_-22px_rgba(0,0,0,0.35)] transition-all duration-500 ease-premium hover:-translate-y-1 hover:border-accent/40 sm:h-24 sm:w-48"
          >
            <Image
              src={t.src}
              alt={i < tools.length ? `${t.name} logo` : ""}
              fill
              sizes="(min-width: 640px) 192px, 50vw"
              className="object-contain p-4 opacity-80 grayscale-[35%] transition-all duration-500 group-hover:opacity-100 group-hover:grayscale-0 sm:p-6"
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
