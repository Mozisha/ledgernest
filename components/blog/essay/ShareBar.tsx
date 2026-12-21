"use client";

import { useState } from "react";

const outline =
  "min-h-11 rounded-lg border border-line bg-transparent px-[18px] text-ink";

export function copyText(text: string) {
  if (navigator.clipboard?.writeText) return navigator.clipboard.writeText(text);
  const ta = document.createElement("textarea");
  ta.value = text;
  document.body.appendChild(ta);
  ta.select();
  document.execCommand("copy");
  ta.remove();
  return Promise.resolve();
}

/** Cite, WhatsApp, LinkedIn and Copy link, under the byline. */
export function ShareBar({
  url,
  title,
  apa,
  bibtex,
}: {
  url: string;
  title: string;
  apa: string;
  bibtex: string;
}) {
  const [copied, setCopied] = useState(false);
  const [citeOpen, setCiteOpen] = useState(false);
  const [citeCopied, setCiteCopied] = useState<"" | "apa" | "bibtex">("");

  const wa = `https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`;
  const li = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;

  return (
    <div className="mb-8">
      <div className="flex flex-wrap gap-2.5 font-sans text-sm font-semibold">
        <button
          type="button"
          aria-expanded={citeOpen}
          aria-controls="cite-panel"
          onClick={() => setCiteOpen((o) => !o)}
          className="min-h-11 border-0 bg-nest-900 px-[18px] text-ivory transition-colors hover:bg-nest-800 rounded-lg"
        >
          Cite
        </button>
        <a href={wa} target="_blank" rel="noopener" className={`${outline} inline-flex items-center hover:no-underline`}>
          WhatsApp
        </a>
        <a href={li} target="_blank" rel="noopener" className={`${outline} inline-flex items-center hover:no-underline`}>
          LinkedIn
        </a>
        <button
          type="button"
          className={outline}
          onClick={() =>
            copyText(url).then(() => {
              setCopied(true);
              setTimeout(() => setCopied(false), 2000);
            })
          }
        >
          {copied ? "Copied" : "Copy link"}
        </button>
      </div>

      {citeOpen ? (
        <div id="cite-panel" className="mt-4 border border-line bg-cream p-5 font-sans text-sm leading-normal rounded-xl">
          {(
            [
              ["apa", "APA", apa],
              ["bibtex", "BibTeX", bibtex],
            ] as const
          ).map(([key, label, text]) => (
            <div key={key} className="mb-4 last:mb-0">
              <div className="mb-1.5 flex items-center justify-between gap-4">
                <span className="text-xs font-semibold uppercase tracking-[.1em] text-muted">{label}</span>
                <button
                  type="button"
                  className="min-h-11 border-0 bg-transparent px-0 font-semibold text-nest-800 rounded-lg"
                  onClick={() =>
                    copyText(text).then(() => {
                      setCiteCopied(key);
                      setTimeout(() => setCiteCopied(""), 2000);
                    })
                  }
                >
                  {citeCopied === key ? "Copied" : `Copy ${label}`}
                </button>
              </div>
              <pre className="m-0 whitespace-pre-wrap break-words border border-line bg-white p-3 font-mono text-[13px] rounded-xl">
                {text}
              </pre>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
