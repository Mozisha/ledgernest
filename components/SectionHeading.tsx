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
        className={`display text-[1.6rem] leading-[1.15] sm:text-[2.6rem] lg:text-[2.9rem] ${
          light ? "text-ivory" : "text-nest-900"
        }`}
      >
        {title}
      </h2>
      {intro && (
        <p
          className={`mt-4 text-[1rem] leading-relaxed sm:mt-6 sm:text-[1.08rem] ${align === "center" ? "mx-auto" : ""} max-w-2xl ${
            light ? "text-ivory/65" : "text-muted"
          }`}
        >
          {intro}
        </p>
      )}
    </Reveal>
  );
}
