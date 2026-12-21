"use client";

import { Check, ChevronDown } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

export type SelectOption = { value: string; label: string };

/**
 * Custom dropdown (replaces the native <select>). Follows the WAI-ARIA
 * "select-only combobox" pattern: a button opens a listbox popover.
 * Keyboard: ↑/↓ to move, Enter/Space to choose, Esc to close, Home/End, type a letter to jump.
 *
 * Works inside plain GET forms via `name` (a hidden input carries the value);
 * `submitOnChange` submits the form as soon as an option is picked.
 */
export function Select({
  options,
  value,
  defaultValue,
  onChange,
  name,
  id,
  submitOnChange = false,
  size = "md",
  align = "left",
  className = "",
  ariaLabel,
}: {
  options: SelectOption[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  name?: string;
  id?: string;
  submitOnChange?: boolean;
  size?: "sm" | "md";
  align?: "left" | "right";
  className?: string;
  /** Only needed when there is no <label htmlFor={id}>. */
  ariaLabel?: string;
}) {
  const auto = useId();
  const triggerId = id ?? `${auto}-select`;
  const listId = `${auto}-list`;
  const [inner, setInner] = useState(defaultValue ?? options[0]?.value ?? "");
  const current = value ?? inner;
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const hidden = useRef<HTMLInputElement>(null);
  const typed = useRef({ text: "", at: 0 });

  const selectedIndex = Math.max(0, options.findIndex((o) => o.value === current));
  const selected = options[selectedIndex];

  // Close on outside click.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  // Keep the highlighted option in view.
  useEffect(() => {
    if (open) document.getElementById(`${listId}-${active}`)?.scrollIntoView({ block: "nearest" });
  }, [open, active, listId]);

  function show(index = selectedIndex) {
    setActive(index);
    setOpen(true);
  }

  function choose(index: number) {
    const opt = options[index];
    if (!opt) return;
    setOpen(false);
    button.current?.focus();
    if (opt.value === current) return;
    if (value === undefined) setInner(opt.value);
    onChange?.(opt.value);
    if (submitOnChange && hidden.current?.form) {
      hidden.current.value = opt.value; // update now; React re-renders after submit is queued
      const form = hidden.current.form;
      setTimeout(() => form.requestSubmit(), 0);
    }
  }

  function onKeyDown(e: React.KeyboardEvent) {
    const last = options.length - 1;
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        if (!open) show();
        else setActive((i) => Math.min(last, i + 1));
        return;
      case "ArrowUp":
        e.preventDefault();
        if (!open) show();
        else setActive((i) => Math.max(0, i - 1));
        return;
      case "Home":
        if (open) { e.preventDefault(); setActive(0); }
        return;
      case "End":
        if (open) { e.preventDefault(); setActive(last); }
        return;
      case "Enter":
      case " ":
        e.preventDefault();
        if (open) choose(active);
        else show();
        return;
      case "Escape":
        if (open) { e.preventDefault(); setOpen(false); }
        return;
      case "Tab":
        if (open) setOpen(false);
        return;
    }
    // Type-ahead: jump to the first option starting with the typed letters.
    if (e.key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey) {
      const now = Date.now();
      const t = typed.current;
      t.text = now - t.at > 700 ? e.key.toLowerCase() : t.text + e.key.toLowerCase();
      t.at = now;
      const hit = options.findIndex((o) => o.label.toLowerCase().startsWith(t.text));
      if (hit >= 0) {
        if (open) setActive(hit);
        else choose(hit);
      }
    }
  }

  const h = size === "sm" ? "min-h-9 text-sm" : "min-h-10 text-sm";

  return (
    <div ref={root} className={`relative inline-block font-sans ${className}`}>
      {name ? <input ref={hidden} type="hidden" name={name} value={current} /> : null}
      <button
        ref={button}
        id={triggerId}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-activedescendant={open ? `${listId}-${active}` : undefined}
        aria-label={ariaLabel}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={onKeyDown}
        className={`flex w-full items-center justify-between gap-2 rounded-lg border bg-white pl-3 pr-2.5 text-left text-ink transition-colors ${h} ${
          open ? "border-outline" : "border-line hover:border-outline"
        }`}
      >
        <span className="truncate">{selected?.label}</span>
        <ChevronDown
          size={16}
          aria-hidden="true"
          className={`flex-none text-muted transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
      </button>

      <ul
        id={listId}
        role="listbox"
        aria-labelledby={triggerId}
        tabIndex={-1}
        hidden={!open}
        className={`select-pop absolute z-50 mt-1.5 max-h-72 min-w-full overflow-auto rounded-xl border border-line bg-white p-1.5 shadow-[0_16px_40px_-12px_rgba(27,23,19,.28)] ${
          align === "right" ? "right-0" : "left-0"
        }`}
      >
        {options.map((o, i) => {
          const isSel = i === selectedIndex;
          return (
            <li
              key={o.value}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={isSel}
              onMouseDown={(e) => e.preventDefault()} // keep focus on the button
              onMouseEnter={() => setActive(i)}
              onClick={() => choose(i)}
              className={`flex cursor-pointer items-center justify-between gap-4 whitespace-nowrap rounded-lg px-3 py-2 text-sm ${
                i === active ? "bg-cream" : ""
              } ${isSel ? "font-semibold text-ink" : "text-ink"}`}
            >
              {o.label}
              <Check size={15} aria-hidden="true" className={isSel ? "text-nest-800" : "invisible"} />
            </li>
          );
        })}
      </ul>
    </div>
  );
}
