"use client";

import { useSyncExternalStore } from "react";

// One vote per reader per essay, remembered in the browser. Server-side vote
// counting is not built yet, so results show "Results appear soon" (the build
// guide's rule below the 30-vote threshold).

const EVENT = "stance-vote";
const key = (slug: string) => `vote:${slug}`;

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

function useVote(slug: string) {
  return useSyncExternalStore(
    subscribe,
    () => {
      try {
        return localStorage.getItem(key(slug)) || "";
      } catch {
        return "";
      }
    },
    () => "",
  );
}

export function StancePoll({
  slug,
  question,
  options,
}: {
  slug: string;
  question: string;
  options: readonly string[];
}) {
  const vote = useVote(slug);

  function pick(o: string) {
    try {
      localStorage.setItem(key(slug), o);
    } catch {}
    window.dispatchEvent(new Event(EVENT));
    // TODO: POST the vote to the server once vote counting is set up.
  }

  return (
    <section aria-labelledby="poll-q" className="mb-10 border border-line px-7 py-6 rounded-xl">
      <div className="mb-2 font-sans text-xs font-semibold uppercase tracking-[.1em] text-nest-800">
        Your view
      </div>
      <h2 id="poll-q" className="mb-4 mt-0 font-display text-[22px] font-semibold leading-[1.2]">
        {question}
      </h2>
      {vote ? (
        <p role="status" className="m-0 text-lg">
          You said: <strong>{vote}</strong>. Results are at the end.
        </p>
      ) : (
        <div className="flex flex-wrap gap-2.5">
          {options.map((o) => (
            <button
              key={o}
              type="button"
              onClick={() => pick(o)}
              className="min-h-11 border border-line bg-transparent px-[18px] font-sans text-sm font-semibold text-ink rounded-lg"
            >
              {o}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

export function PollResults({ slug, options }: { slug: string; options: readonly string[] }) {
  const vote = useVote(slug);
  if (!vote) return null;
  return (
    <div className="mb-2 mt-8 border border-line bg-cream px-6 py-5 font-sans text-[15px] leading-normal rounded-xl">
      <div className="mb-2.5 text-xs font-semibold uppercase tracking-[.1em] text-muted">Readers said</div>
      {options.map((o) => (
        <div key={o} className="flex justify-between gap-4 border-t border-line py-1.5">
          <span>
            {o}
            {o === vote ? " (you)" : ""}
          </span>
        </div>
      ))}
      <p className="mb-0 mt-2.5 text-muted">Results appear soon.</p>
    </div>
  );
}
