"use client";

import { Reply } from "lucide-react";
import { useState } from "react";
import { CommentForm } from "./CommentForm";

/** "Reply" under a comment; opens a reply form in place. */
export function ReplyButton({ postId, parentId, authorName }: { postId: number; parentId: number; authorName: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="mt-2">
      {open ? (
        <div className="mt-3 rounded-xl border border-line bg-cream/60 p-4">
          <CommentForm postId={postId} parentId={parentId} replyingTo={authorName} onCancel={() => setOpen(false)} />
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={`Reply to ${authorName}`}
          className="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2 font-sans text-sm font-semibold text-muted hover:bg-cream hover:text-ink"
        >
          <Reply size={15} aria-hidden="true" /> Reply
        </button>
      )}
    </div>
  );
}
