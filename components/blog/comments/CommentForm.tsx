"use client";

import { useEffect, useId, useRef, useState } from "react";
import { COMMENT_LIMITS as L } from "@/lib/blog/comment-types";

const SAVED_KEY = "comment-author";
const field = "w-full rounded-lg border border-line bg-white px-3 py-2.5 font-sans text-base text-ink placeholder:text-[#8A7B66]";
const label = "mb-1.5 block font-sans text-sm font-semibold text-ink";

type Props = {
  postId: number;
  parentId?: number;
  replyingTo?: string;
  onCancel?: () => void;
};

/** Comment / reply form. Sends to /api/comments; new comments wait for approval. */
export function CommentForm({ postId, parentId, replyingTo, onCancel }: Props) {
  const uid = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const started = useRef(0);
  const [count, setCount] = useState(0);
  const [state, setState] = useState<{ kind: "idle" | "sending" | "done" | "error"; message?: string; field?: string }>({
    kind: "idle",
  });

  // Note when the form appeared (bots submit instantly) and fill in saved name/email.
  useEffect(() => {
    started.current = Date.now();
    try {
      const saved = JSON.parse(localStorage.getItem(SAVED_KEY) || "null") as { name?: string; email?: string } | null;
      const f = formRef.current;
      if (saved && f) {
        const n = f.elements.namedItem("name") as HTMLInputElement | null;
        const e = f.elements.namedItem("email") as HTMLInputElement | null;
        if (n && !n.value && saved.name) n.value = saved.name;
        if (e && !e.value && saved.email) e.value = saved.email;
      }
    } catch {}
  }, []);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = e.currentTarget;
    const data = Object.fromEntries(new FormData(f)) as Record<string, string>;
    setState({ kind: "sending" });
    try {
      const res = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, postId, parentId: parentId ?? null, elapsed: Date.now() - started.current }),
      });
      const j = (await res.json().catch(() => ({}))) as { message?: string; field?: string };
      if (!res.ok) {
        setState({ kind: "error", message: j.message || "Something went wrong. Please try again.", field: j.field });
        if (j.field) (f.elements.namedItem(j.field) as HTMLElement | null)?.focus();
        return;
      }
      try {
        localStorage.setItem(SAVED_KEY, JSON.stringify({ name: data.name, email: data.email }));
      } catch {}
      setState({ kind: "done", message: j.message });
    } catch {
      setState({ kind: "error", message: "You seem to be offline. Please try again." });
    }
  }

  if (state.kind === "done") {
    return (
      <div role="status" className="rounded-xl border border-nest-900/30 bg-nest-900/5 p-5 font-sans">
        <p className="m-0 font-semibold text-nest-900">Comment received</p>
        <p className="mb-0 mt-1 text-sm text-muted">{state.message}</p>
        {onCancel ? (
          <button type="button" onClick={onCancel} className="mt-3 text-sm font-semibold text-ink underline">
            Close
          </button>
        ) : (
          <button type="button" onClick={() => { setCount(0); setState({ kind: "idle" }); }} className="mt-3 text-sm font-semibold text-ink underline">
            Write another comment
          </button>
        )}
      </div>
    );
  }

  const err = (name: string) => state.kind === "error" && state.field === name;
  const errId = `${uid}-error`;

  return (
    <form ref={formRef} onSubmit={submit} noValidate={false} className="space-y-4 font-sans" aria-label={replyingTo ? `Reply to ${replyingTo}` : "Leave a comment"}>
      <div>
        <label htmlFor={`${uid}-body`} className={label}>
          {replyingTo ? `Reply to ${replyingTo}` : "Your comment"}
        </label>
        <textarea
          id={`${uid}-body`}
          name="body"
          required
          minLength={L.minBody}
          maxLength={L.body}
          rows={replyingTo ? 4 : 5}
          autoFocus={!!replyingTo}
          onInput={(e) => setCount(e.currentTarget.value.length)}
          aria-invalid={err("body") || undefined}
          aria-describedby={`${uid}-count${err("body") ? ` ${errId}` : ""}`}
          className={`${field} resize-y leading-relaxed`}
        />
        <p id={`${uid}-count`} className={`mb-0 mt-1 text-right text-xs ${count > L.body - 100 ? "text-nest-800" : "text-muted"}`}>
          {count}/{L.body}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor={`${uid}-name`} className={label}>Name</label>
          <input
            id={`${uid}-name`}
            name="name"
            required
            maxLength={L.name}
            autoComplete="name"
            aria-invalid={err("name") || undefined}
            aria-describedby={err("name") ? errId : undefined}
            className={field}
          />
        </div>
        <div>
          <label htmlFor={`${uid}-email`} className={label}>
            Email <span className="font-normal text-muted">(never shown)</span>
          </label>
          <input
            id={`${uid}-email`}
            name="email"
            type="email"
            required
            maxLength={L.email}
            autoComplete="email"
            aria-invalid={err("email") || undefined}
            aria-describedby={err("email") ? errId : undefined}
            className={field}
          />
        </div>
      </div>

      {/* Honeypot: hidden from people and screen readers; bots fill it in. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
        </label>
      </div>

      {state.kind === "error" ? (
        <p id={errId} role="alert" className="m-0 text-sm font-semibold text-red-800">
          {state.message}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={state.kind === "sending"}
          className="inline-flex min-h-11 items-center rounded-lg bg-nest-900 px-5 text-sm font-semibold text-ivory transition-colors hover:bg-nest-800 disabled:opacity-60"
        >
          {state.kind === "sending" ? "Sending…" : replyingTo ? "Post reply" : "Post comment"}
        </button>
        {onCancel ? (
          <button type="button" onClick={onCancel} className="inline-flex min-h-11 items-center rounded-lg border border-line bg-white px-4 text-sm font-semibold">
            Cancel
          </button>
        ) : null}
        <p className="m-0 text-xs text-muted">Comments appear after approval. Be kind and stay on topic.</p>
      </div>
    </form>
  );
}
