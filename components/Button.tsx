import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

type Variant = "accent" | "light" | "dark" | "outline-light" | "outline-dark";

const variants: Record<Variant, string> = {
  accent:
    "bg-accent text-nest-950 hover:bg-accent-light shadow-[0_12px_32px_-14px_color-mix(in_oklab,var(--color-accent)_90%,transparent)] hover:shadow-[0_16px_40px_-14px_var(--color-accent)]",
  light: "bg-ivory text-nest-900 hover:bg-white",
  dark: "bg-nest-900 text-ivory hover:bg-nest-800 shadow-[0_12px_30px_-16px_rgba(11,11,12,0.8)]",
  "outline-light": "border border-ivory/30 text-ivory hover:border-accent-light hover:text-accent-light backdrop-blur-sm",
  "outline-dark": "border border-nest-900/20 text-nest-900 hover:border-nest-900 hover:bg-nest-900 hover:text-ivory",
};

export const buttonBase =
  "group/btn relative inline-flex items-center justify-center gap-2.5 overflow-hidden rounded-full px-7 py-3.5 text-[0.9rem] font-medium tracking-[0.01em] transition-all duration-500 ease-premium hover:-translate-y-0.5 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0";

export function buttonClass(variant: Variant = "accent", extra = "") {
  return `${buttonBase} ${variants[variant]} ${extra}`;
}

type Props = Omit<ComponentProps<typeof Link>, "className"> & {
  variant?: Variant;
  className?: string;
  icon?: ReactNode;
  external?: boolean;
};

export function ButtonLink({ variant = "accent", className = "", icon, external, children, ...rest }: Props) {
  const content = (
    <>
      {children}
      {icon && (
        <span className="transition-transform duration-500 ease-premium group-hover/btn:translate-x-1">{icon}</span>
      )}
    </>
  );
  const href = String(rest.href);
  if (external || /^(tel|mailto|https?):/.test(href)) {
    return (
      <a
        href={href}
        target={external ? "_blank" : undefined}
        rel={external ? "noopener noreferrer" : undefined}
        className={buttonClass(variant, className)}
        aria-label={rest["aria-label"]}
      >
        {content}
      </a>
    );
  }
  return (
    <Link {...rest} className={buttonClass(variant, className)}>
      {content}
    </Link>
  );
}
