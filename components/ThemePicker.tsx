"use client";

import { useState, useTransition } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Palette, X } from "lucide-react";
import { accentColour, accents, brandColour, brands, contrast, themeVariables, titleFont, titleFonts, type SiteTheme, type Swatch } from "@/lib/theme";
import { saveSiteTheme } from "./theme-actions";

/** Applies a theme to the open page straight away, without saving it. */
function preview(theme: SiteTheme) {
  for (const [name, value] of Object.entries(themeVariables(theme))) document.documentElement.style.setProperty(name, value);
}

/** One row of the picker: preset swatches plus a custom colour. */
function ColourGroup({
  label,
  list,
  value,
  colour,
  warning,
  onPick,
}: {
  label: string;
  list: Swatch[];
  value: string;
  colour: string;
  warning?: string;
  onPick: (next: string) => void;
}) {
  const current = list.find((s) => s.id === value);
  return (
    <fieldset className="mt-5">
      <legend className="flex w-full items-baseline justify-between text-[0.85rem] font-medium">
        {label}
        <span className="text-[0.78rem] font-normal text-muted">{current ? current.name : "Custom colour"}</span>
      </legend>
      <div className="mt-3 grid grid-cols-6 gap-2">
        {list.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => onPick(s.id)}
            title={s.name}
            aria-label={s.name}
            aria-pressed={value === s.id}
            className="relative aspect-square rounded-full ring-offset-2 transition-transform hover:scale-110 aria-pressed:ring-2 aria-pressed:ring-nest-900"
            style={{ backgroundColor: s.base }}
          >
            {value === s.id && (
              <Check
                className={`absolute inset-0 m-auto h-3.5 w-3.5 ${contrast(s.base, "#ffffff") >= 3 ? "text-white" : "text-nest-950"}`}
                aria-hidden
              />
            )}
          </button>
        ))}
        <label
          title="Pick any colour"
          className="relative flex aspect-square cursor-pointer items-center justify-center overflow-hidden rounded-full ring-1 ring-nest-900/15"
          style={{ background: "conic-gradient(#f87171, #fbbf24, #34d399, #60a5fa, #a78bfa, #f87171)" }}
        >
          <span className="sr-only">Pick any {label.toLowerCase()}</span>
          <input type="color" value={colour} onChange={(e) => onPick(e.target.value)} className="absolute inset-0 cursor-pointer opacity-0" />
        </label>
      </div>
      {warning && <p className="mt-2 text-[0.78rem] leading-snug text-red-700">{warning}</p>}
    </fieldset>
  );
}

/** Development-only panel for trying colour themes on the live page and saving one as the site's theme. */
export function ThemePicker({ saved }: { saved: SiteTheme }) {
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState(saved);
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const [saving, startSaving] = useTransition();

  const apply = (next: SiteTheme) => {
    setTheme(next);
    setStatus(null);
    preview(next);
  };

  const brand = brandColour(theme.brand);
  const accent = accentColour(theme.accent);
  const darkBrand = themeVariables(theme)["--color-nest-950"];
  const unsaved = theme.brand !== saved.brand || theme.accent !== saved.accent || titleFont(theme.font).id !== titleFont(saved.font).id;

  return (
    <div className="fixed bottom-20 left-5 z-50 sm:left-8">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.25 }}
            className="absolute bottom-16 left-0 max-h-[calc(100dvh-10rem)] w-[310px] overflow-y-auto rounded-[20px] border border-nest-900/10 bg-white p-5 text-nest-900 shadow-[0_30px_60px_-20px_rgba(0,0,0,0.35)]"
            role="dialog"
            aria-label="Site theme"
          >
            <div className="flex items-center justify-between">
              <p className="font-display text-[1rem]">Site theme</p>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close theme picker" className="rounded-full p-1 text-muted hover:text-nest-900">
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-1 text-[0.8rem] leading-snug text-muted">Only you see this, while running the site locally.</p>

            <ColourGroup
              label="Main colour"
              list={brands}
              value={theme.brand}
              colour={brand}
              warning={contrast(brand, "#ffffff") < 4.5 ? "This is light, so white text on dark sections will be hard to read. Try a darker shade." : undefined}
              onPick={(brandChoice) => apply({ ...theme, brand: brandChoice })}
            />
            <ColourGroup
              label="Accent"
              list={accents}
              value={theme.accent}
              colour={accent}
              warning={contrast(accent, darkBrand) < 4.5 ? "This is dark, so it won't stand out on dark sections or behind button text. Try a lighter shade." : undefined}
              onPick={(accentChoice) => apply({ ...theme, accent: accentChoice })}
            />

            <fieldset className="mt-5">
              <legend className="flex w-full items-baseline justify-between text-[0.85rem] font-medium">
                Title font
                <span className="text-[0.78rem] font-normal text-muted">{titleFont(theme.font).name}</span>
              </legend>
              <div className="mt-3 grid grid-cols-3 gap-2">
                {titleFonts.map((f) => {
                  const on = titleFont(theme.font).id === f.id;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => apply({ ...theme, font: f.id })}
                      title={`${f.name}: ${f.note}`}
                      aria-pressed={on}
                      className="flex flex-col items-center rounded-xl border border-nest-900/10 px-1 py-2 transition-colors hover:border-nest-900/30 aria-pressed:border-nest-900 aria-pressed:bg-nest-900/[0.04]"
                    >
                      <span
                        className="text-[1.35rem] leading-none text-nest-900"
                        style={{ fontFamily: `var(${f.variable})`, fontWeight: f.weight, letterSpacing: f.tracking }}
                        aria-hidden
                      >
                        Ag
                      </span>
                      <span className="mt-1 w-full truncate text-center text-[0.68rem] text-muted">{f.name}</span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <div className="mt-6 flex gap-2">
              <button
                type="button"
                disabled={!unsaved || saving}
                onClick={() =>
                  startSaving(async () => {
                    setStatus(await saveSiteTheme(theme));
                  })
                }
                className="flex-1 rounded-full bg-nest-900 px-4 py-2.5 text-[0.82rem] font-medium text-ivory transition-opacity disabled:opacity-40"
              >
                {saving ? "Saving…" : "Save as site theme"}
              </button>
              <button
                type="button"
                disabled={!unsaved}
                onClick={() => apply(saved)}
                className="rounded-full border border-nest-900/15 px-4 py-2.5 text-[0.82rem] disabled:opacity-40"
              >
                Undo
              </button>
            </div>
            {status && (
              <p className={`mt-3 text-[0.78rem] ${status.ok ? "text-nest-800" : "text-red-700"}`} role="status">
                {status.message}
              </p>
            )}
            {unsaved && !status && <p className="mt-3 text-[0.78rem] text-muted">Previewing. Reloading the page shows the saved theme.</p>}
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label="Change site theme"
        className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-nest-900 shadow-[0_12px_30px_-10px_rgba(0,0,0,0.45)] ring-1 ring-nest-900/10 transition-transform hover:scale-105"
      >
        <Palette className="h-5 w-5" />
      </button>
    </div>
  );
}
