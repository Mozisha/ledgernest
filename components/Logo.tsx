import Image from "next/image";
import Link from "next/link";

/** The bird perched on a stack of ledgers, from the LedgerNest logo. */
export function LogoMark({ className = "h-9 w-9", eye = "var(--color-ivory)" }: { className?: string; eye?: string }) {
  return (
    <svg className={className} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path
        d="M31 12C33.5 12 35.5 13.7 36.2 15.8L40 16.8L36.5 19C35.8 23.5 31.5 27.5 24 28.5L14 29.5L11 31.5L15.5 26C16.5 20.5 21.5 12 31 12Z"
        fill="currentColor"
      />
      <circle cx="32.5" cy="15.8" r="1.1" fill={eye} />
      <path
        d="M16 32.5H33C34.4 32.5 35.5 33.6 35.5 35C35.5 36.4 34.4 37.5 33 37.5H18C16.6 37.5 15.5 38.6 15.5 40C15.5 41.4 16.6 42.5 18 42.5H34"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function Logo({ tone = "light" }: { tone?: "light" | "dark" }) {
  const light = tone === "light";
  // On dark backgrounds (the navbar and footer), use the client's gold logo artwork (the white one is logo-nav.png).
  if (light) {
    return (
      <Link href="/" aria-label="LedgerNest home" className="group flex items-center">
        <Image
          src="/images/logo-gold.png"
          alt="LedgerNest Tax Advisory"
          width={1056}
          height={309}
          priority
          className="h-11 w-auto transition-transform duration-700 ease-premium group-hover:scale-[1.03] sm:h-12 lg:h-14"
        />
      </Link>
    );
  }
  return (
    <Link href="/" aria-label="LedgerNest home" className="group flex items-center gap-2.5">
      <span
        className={`transition-transform duration-700 ease-premium group-hover:-rotate-6 ${
          light ? "text-accent-light" : "text-nest-800"
        }`}
      >
        <LogoMark className="h-10 w-10" eye={light ? "var(--color-nest-950)" : "var(--color-ivory)"} />
      </span>
      <span className="flex flex-col leading-none">
        <span className={`font-display text-[1.4rem] font-bold tracking-[-0.03em] ${light ? "text-ivory" : "text-nest-900"}`}>
          LedgerNest
        </span>
        <span
          className={`mt-1 text-[0.58rem] font-semibold tracking-[0.32em] uppercase ${
            light ? "text-accent-light/80" : "text-nest-700"
          }`}
        >
          Tax Advisory
        </span>
      </span>
    </Link>
  );
}
