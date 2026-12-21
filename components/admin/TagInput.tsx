"use client";

import { X } from "lucide-react";
import { useState } from "react";
import { normalizeTag } from "@/lib/blog/post-types";

/** Type a tag and press Enter or comma. Suggests tags already in use. */
export function TagInput({
  value,
  onChange,
  suggestions,
}: {
  value: string[];
  onChange: (tags: string[]) => void;
  suggestions: string[];
}) {
  const [draft, setDraft] = useState("");

  function add(raw: string) {
    const t = normalizeTag(raw);
    if (t && !value.includes(t) && value.length < 12) onChange([...value, t]);
    setDraft("");
  }

  const unused = suggestions.filter((s) => !value.includes(s));

  return (
    <div>
      <div className="flex min-h-11 flex-wrap items-center gap-1.5 border border-line bg-white p-1.5 rounded-lg">
        {value.map((t) => (
          <span key={t} className="inline-flex items-center gap-1 bg-cream py-1 pl-2 pr-1 text-sm rounded-lg">
            {t}
            <button
              type="button"
              aria-label={`Remove tag ${t}`}
              onClick={() => onChange(value.filter((x) => x !== t))}
              className="inline-flex h-6 w-6 items-center justify-center hover:bg-line"
            >
              <X size={14} />
            </button>
          </span>
        ))}
        <input
          id="tags"
          list="tag-suggestions"
          value={draft}
          onChange={(e) => {
            const v = e.target.value;
            if (v.endsWith(",")) add(v.slice(0, -1));
            else setDraft(v);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add(draft);
            } else if (e.key === "Backspace" && !draft && value.length) {
              onChange(value.slice(0, -1));
            }
          }}
          onBlur={() => draft && add(draft)}
          placeholder={value.length ? "" : "e.g. education, africa"}
          className="min-w-[120px] flex-1 border-0 bg-transparent px-1 py-1 text-sm outline-none rounded-xl"
        />
        <datalist id="tag-suggestions">
          {unused.map((s) => (
            <option key={s} value={s} />
          ))}
        </datalist>
      </div>
      {unused.length ? (
        <div className="mt-2 flex flex-wrap gap-1.5 text-xs">
          <span className="text-muted">Used before:</span>
          {unused.slice(0, 10).map((s) => (
            <button key={s} type="button" onClick={() => add(s)} className="rounded-full border border-line bg-white px-1.5 py-0.5 hover:bg-cream">
              + {s}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
