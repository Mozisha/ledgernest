"use client";

import { Trash2 } from "lucide-react";
import { useState } from "react";
import { removePost } from "@/app/admin/actions";

/** Two-step delete: the first click asks, the second deletes. */
export function DeleteButton({ id, title, redirectAfter = false }: { id: number; title: string; redirectAfter?: boolean }) {
  const [confirming, setConfirming] = useState(false);

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        aria-label={`Delete “${title}”`}
        className="inline-flex min-h-9 items-center gap-1 border border-line bg-white px-2.5 text-sm text-red-800 rounded-lg"
      >
        <Trash2 size={15} /> Delete
      </button>
    );
  }

  return (
    <form action={removePost} className="inline-flex items-center gap-1.5">
      <input type="hidden" name="id" value={id} />
      {redirectAfter ? <input type="hidden" name="redirect" value="1" /> : null}
      <span className="text-sm font-semibold text-red-800">Delete for good?</span>
      <button type="submit" className="min-h-9 bg-red-800 px-2.5 text-sm font-semibold text-white rounded-lg">Yes, delete</button>
      <button type="button" onClick={() => setConfirming(false)} className="min-h-9 border border-line bg-white px-2.5 text-sm rounded-lg">
        Cancel
      </button>
    </form>
  );
}
