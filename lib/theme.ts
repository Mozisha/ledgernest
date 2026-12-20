/**
 * Site colour themes, in two parts:
 * - brand: the main colour (dark sections, headings, footer). One base colour; lighter and darker shades are worked out from it.
 * - accent: the highlight colour (highlighted heading words, main buttons, icons, step numbers).
 */

export type Swatch = { id: string; name: string; base: string };
export type SiteTheme = { brand: string; accent: string; font?: string };

/** Title fonts (see lib/fonts.ts). Weight and letter-spacing are tuned per font, since display serifs come in one weight. */
export type TitleFont = { id: string; name: string; note: string; variable: string; weight: number; tracking: string };
export const titleFonts: TitleFont[] = [
  { id: "jakarta", name: "Plus Jakarta Sans", note: "Clean, modern sans", variable: "--font-t-jakarta", weight: 600, tracking: "-0.035em" },
  { id: "syne", name: "Syne", note: "Bold, artistic, wide", variable: "--font-t-syne", weight: 700, tracking: "-0.03em" },
  { id: "instrument", name: "Instrument Serif", note: "Slim, high-fashion serif", variable: "--font-t-instrument", weight: 400, tracking: "-0.01em" },
  { id: "outfit", name: "Outfit", note: "Rounded, geometric, polished", variable: "--font-t-outfit", weight: 500, tracking: "-0.025em" },
  { id: "sora", name: "Sora", note: "Crisp, tech-forward sans", variable: "--font-t-sora", weight: 600, tracking: "-0.035em" },
  { id: "dmserif", name: "DM Serif Display", note: "Rich, classic display serif", variable: "--font-t-dmserif", weight: 400, tracking: "-0.015em" },
  { id: "space", name: "Space Grotesk", note: "Quirky, techy grotesque", variable: "--font-t-space", weight: 600, tracking: "-0.035em" },
  { id: "unbounded", name: "Unbounded", note: "Wide, futuristic, statement", variable: "--font-t-unbounded", weight: 600, tracking: "-0.04em" },
  { id: "playfair", name: "Playfair Display", note: "Elegant, editorial serif", variable: "--font-t-playfair", weight: 600, tracking: "-0.02em" },
  { id: "manrope", name: "Manrope", note: "Modern, confident sans", variable: "--font-t-manrope", weight: 700, tracking: "-0.035em" },
  { id: "urbanist", name: "Urbanist", note: "Sleek, geometric, airy", variable: "--font-t-urbanist", weight: 600, tracking: "-0.03em" },
  { id: "montserrat", name: "Montserrat", note: "Strong, classic geometric", variable: "--font-t-montserrat", weight: 600, tracking: "-0.035em" },
  { id: "poppins", name: "Poppins", note: "Friendly, round, popular", variable: "--font-t-poppins", weight: 600, tracking: "-0.03em" },
  { id: "redhat", name: "Red Hat Display", note: "Sharp, corporate, refined", variable: "--font-t-redhat", weight: 700, tracking: "-0.03em" },
  { id: "epilogue", name: "Epilogue", note: "Editorial, slightly quirky", variable: "--font-t-epilogue", weight: 700, tracking: "-0.04em" },
  { id: "josefin", name: "Josefin Sans", note: "Vintage, elegant geometric", variable: "--font-t-josefin", weight: 600, tracking: "-0.02em" },
  { id: "archivo", name: "Archivo", note: "Solid, newspaper grotesque", variable: "--font-t-archivo", weight: 700, tracking: "-0.03em" },
  { id: "cormorant", name: "Cormorant Garamond", note: "Luxurious, delicate serif", variable: "--font-t-cormorant", weight: 600, tracking: "-0.01em" },
  { id: "bodoni", name: "Bodoni Moda", note: "High-contrast fashion serif", variable: "--font-t-bodoni", weight: 600, tracking: "-0.02em" },
  { id: "lora", name: "Lora", note: "Warm, readable book serif", variable: "--font-t-lora", weight: 600, tracking: "-0.02em" },
];
export const titleFont = (choice?: string) => titleFonts.find((f) => f.id === choice) ?? titleFonts[0];

export const brands: Swatch[] = [
  { id: "charcoal", name: "Charcoal", base: "#151517" },
  { id: "graphite", name: "Graphite grey", base: "#2b2f35" },
  { id: "slate", name: "Slate grey", base: "#3b4350" },
  { id: "navy", name: "Navy", base: "#0f1f3d" },
  { id: "royal", name: "Royal blue", base: "#1c3578" },
  { id: "teal", name: "Teal (original)", base: "#0a2629" },
  { id: "forest", name: "Forest green", base: "#123524" },
  { id: "burgundy", name: "Burgundy", base: "#4a1424" },
  { id: "plum", name: "Plum", base: "#2e1a3d" },
  { id: "espresso", name: "Espresso", base: "#2b1d16" },
];

/** Accents sit behind dark text on buttons, so they are all mid-to-light colours. */
export const accents: Swatch[] = [
  { id: "sky", name: "Sky blue", base: "#5aa9e6" },
  { id: "azure", name: "Azure", base: "#3d8bfd" },
  { id: "teal-accent", name: "Aqua", base: "#3cc6c0" },
  { id: "emerald", name: "Emerald", base: "#34c38f" },
  { id: "lime", name: "Lime", base: "#a3d65c" },
  { id: "amber", name: "Amber", base: "#f0b43c" },
  { id: "gold", name: "Gold (previous)", base: "#c9a566" },
  { id: "coral", name: "Coral", base: "#f2836b" },
  { id: "rose", name: "Rose", base: "#ec7fa6" },
  { id: "lavender", name: "Lavender", base: "#a99cf0" },
  { id: "silver", name: "Silver", base: "#c3c8d0" },
];

const HEX = /^#[0-9a-f]{6}$/i;

const pick = (list: Swatch[], choice: string) =>
  HEX.test(choice) ? choice.toLowerCase() : (list.find((s) => s.id === choice) ?? list[0]).base;

export const brandColour = (choice: string) => pick(brands, choice);
export const accentColour = (choice: string) => pick(accents, choice);

/** A saved choice is either a preset id from its list or a custom colour such as "#1a2b3c". */
export function isValidTheme(theme: unknown): theme is SiteTheme {
  if (!theme || typeof theme !== "object") return false;
  const { brand, accent } = theme as Record<string, unknown>;
  const ok = (v: unknown, list: Swatch[]) => typeof v === "string" && (HEX.test(v) || list.some((s) => s.id === v));
  const { font } = theme as Record<string, unknown>;
  const fontOk = font === undefined || (typeof font === "string" && titleFonts.some((f) => f.id === font));
  return ok(brand, brands) && ok(accent, accents) && fontOk;
}

const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const toHex = (rgb: number[]) => `#${rgb.map((c) => Math.round(c).toString(16).padStart(2, "0")).join("")}`;
const mix = (hex: string, target: number, amount: number) => toHex(channels(hex).map((c) => c + (target - c) * amount));

function luminance(hex: string) {
  const [r, g, b] = channels(hex).map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast between two colours; 4.5 or more is comfortably readable for normal text. */
export function contrast(a: string, b: string) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** The accent darkened just enough to read as text on white. */
function deepen(accent: string) {
  for (let amount = 0; amount <= 1; amount += 0.02) {
    const shade = mix(accent, 0, amount);
    if (contrast(shade, "#ffffff") >= 4.6) return shade;
  }
  return "#000000";
}

/** The CSS variables behind every `nest-*` and `accent*` colour class (see app/globals.css). */
export function themeVariables(theme: SiteTheme): Record<string, string> {
  const base = brandColour(theme.brand);
  const accent = accentColour(theme.accent);
  const font = titleFont(theme.font);
  return {
    "--color-nest-950": mix(base, 0, 0.35),
    "--color-nest-900": base,
    "--color-nest-800": mix(base, 255, 0.08),
    "--color-nest-700": mix(base, 255, 0.16),
    "--color-nest-600": mix(base, 255, 0.24),
    "--color-accent": accent,
    "--color-accent-light": mix(accent, 255, 0.35),
    "--color-accent-deep": deepen(accent),
    "--font-display": `var(${font.variable}), ui-sans-serif, system-ui, sans-serif`,
    "--display-weight": String(font.weight),
    "--display-tracking": font.tracking,
  };
}
