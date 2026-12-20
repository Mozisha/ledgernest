import { CountUp } from "./CountUp";

/**
 * A key figure that animates in: numbers count up ("< 24h", "60 days", "100%"),
 * words drop in letter by letter like bricks ("Weekly", "MTD", "UK + IE").
 */
export function StatFigure({ figure, delay = 0 }: { figure: string; delay?: number }) {
  const m = figure.match(/^(\D*?)(\d+)(.*)$/);
  if (m && !figure.includes(":")) {
    const [, prefix, num, suffix] = m;
    return <CountUp to={Number(num)} prefix={prefix} suffix={suffix} delay={delay} />;
  }
  return (
    <span aria-label={figure}>
      {[...figure].map((ch, i) => (
        <span key={i} aria-hidden className="brick-word" style={{ "--d": `${delay + 0.35 + i * 0.06}s` } as React.CSSProperties}>
          {ch === " " ? "\u00a0" : ch}
        </span>
      ))}
    </span>
  );
}
