import type { ReactNode } from "react";
import { Reveal } from "./Reveal";

export function SectionHeading({
  title,
  intro,
  align = "left",
  tone = "dark",
  className = "",
}: {
  title: ReactNode;
  intro?: ReactNode;
  align?: "left" | "center";
  tone?: "dark" | "light";
  className?: string;
}) {
  const light = tone === "light";
  return (
    <Reveal className={`${align === "center" ? "mx-auto text-center" : ""} max-w-3xl ${className}`}>
      <h2
        className={`display text-[1.9rem] leading-[1.12] sm:text-[2.6rem] lg:text-[2.9rem] ${
          light ? "text-ivory" : "text-nest-900"
        }`}
      >
        {title}
      </h2>
      {intro && (
        <p
          className={`mt-6 text-[1.08rem] leading-relaxed ${align === "center" ? "mx-auto" : ""} max-w-2xl ${
            light ? "text-ivory/65" : "text-muted"
          }`}
        >
          {intro}
        </p>
      )}
    </Reveal>
  );
}
