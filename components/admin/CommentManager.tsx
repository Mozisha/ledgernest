"use client";

import { Check, ExternalLink, Reply, ShieldAlert, ShieldCheck, Trash2, Undo2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { Fragment, useState, useTransition } from "react";
import { moderateComment, removeComment, replyToComment, type CommentActionResult } from "@/app/admin/actions";
import { COMMENT_LIMITS, type AdminComment, type CommentStatus } from "@/lib/blog/comment-types";
import { formatDate } from "@/lib/blog/post-types";
import { ActionMenu, ConfirmDelete, confirmDeleteBtn, menuItem, useMenu } from "./ActionMenu";

const th = "px-4 py-3 font-semibold";

/** Moderation table: one row per comment, a ⋮ menu each, and an inline reply box. */
export function CommentManager({ comments, status }: { comments: AdminComment[]; status: CommentStatus }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [replying, setReplying] = useState<number | null>(null);
  const [errors, setErrors] = useState<Record<number, string>>({});

  const run = (id: number, action: () => Promise<CommentActionResult>, after?: () => void) =>
    start(async () => {
      const r = await action();
      setErrors((e) => ({ ...e, [id]: r.ok ? "" : r.error }));
      if (r.ok) {
        after?.();
        router.refresh();
      }
    });

  return (
    <div className="relative overflow-x-auto">
      <table className="w-full min-w-[860px] border-collapse text-left text-sm">
        <caption className="sr-only">Comments</caption>
        <thead className="bg-cream text-xs uppercase tracking-wide text-muted">
          <tr>
            <th scope="col" className={th}>Comment</th>
            <th scope="col" className={th}>On post</th>
            <th scope="col" className={th}>Date</th>
            <th scope="col" className={`${th} w-16`}>
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {comments.map((c) => (
            <Fragment key={c.id}>
              <tr className={`align-top ${pending ? "" : "hover:bg-cream/50"}`}>
                <td className="max-w-[560px] px-4 py-3">
                  <div className="mb-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="font-semibold text-ink">{c.authorName}</span>
                    {c.isAuthor ? (
                      <span className="rounded-full bg-nest-800 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-white">
                        Author
                      </span>
                    ) : (
                      <a href={`mailto:${c.authorEmail}`} className="text-xs text-muted">
                        {c.authorEmail}
                      </a>
                    )}
                  </div>
                  {c.replyToName ? <p className="mb-1 mt-0 text-xs text-muted">Replying to {c.replyToName}</p> : null}
                  <p className="m-0 line-clamp-4 whitespace-pre-line text-ink">{c.body}</p>
                  {c.replyCount ? (
                    <p className="mb-0 mt-1 text-xs text-muted">
                      {c.replyCount} {c.replyCount === 1 ? "reply" : "replies"}
                    </p>
                  ) : null}
                  {errors[c.id] ? (
                    <p role="alert" className="mb-0 mt-1.5 text-xs font-semibold text-red-800">
                      {errors[c.id]}
                    </p>
                  ) : null}
                </td>
                <td className="max-w-[260px] px-4 py-3">
                  <a href={`/blog/${c.postSlug}`} target="_blank" rel="noopener" className="line-clamp-2 text-ink">
                    {c.postTitle}
                  </a>
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-muted">
                  {formatDate(c.createdAt)}
                  {c.moderatedBy && status !== "pending" ? (
                    <div className="max-w-[180px] truncate text-xs" title={c.moderatedBy}>
                      by {c.moderatedBy}
                    </div>
                  ) : null}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-start justify-end gap-1.5">
                    {status === "pending" ? (
                      <button
                        type="button"
                        disabled={pending}
                        onClick={() => run(c.id, () => moderateComment(c.id, "approved"))}
                        aria-label={`Approve comment by ${c.authorName}`}
                        className="inline-flex min-h-9 items-center gap-1 rounded-lg bg-nest-900 px-3 text-sm font-semibold text-ivory disabled:opacity-50"
                      >
                        <Check size={15} aria-hidden="true" /> Approve
                      </button>
                    ) : null}
                    <ActionMenu label={`Actions for comment by ${c.authorName}`}>
                      <CommentMenuItems
                        c={c}
                        status={status}
                        busy={pending}
                        onReply={() => setReplying(c.id)}
                        onStatus={(s) => run(c.id, () => moderateComment(c.id, s))}
                        onDelete={() => run(c.id, () => removeComment(c.id))}
                      />
                    </ActionMenu>
                  </div>
                </td>
              </tr>
              {replying === c.id ? (
                <tr>
                  <td colSpan={4} className="bg-cream/60 px-4 py-4">
                    <ReplyBox
                      name={c.authorName}
                      approves={status === "pending"}
                      busy={pending}
                      error={errors[c.id]}
                      onCancel={() => setReplying(null)}
                      onSend={(body) => run(c.id, () => replyToComment(c.id, body), () => setReplying(null))}
                    />
                  </td>
                </tr>
              ) : null}
            </Fragment>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function CommentMenuItems({
  c,
  status,
  busy,
  onReply,
  onStatus,
  onDelete,
}: {
  c: AdminComment;
  status: CommentStatus;
  busy: boolean;
  onReply: () => void;
  onStatus: (s: CommentStatus) => void;
  onDelete: () => void;
}) {
  const { close, confirming, setConfirming } = useMenu();
  const act = (fn: () => void) => () => {
    close(true);
    fn();
  };

  if (confirming) {
    return (
      <ConfirmDelete
        title="Delete this comment for good?"
        note={c.replyCount ? `Its ${c.replyCount} ${c.replyCount === 1 ? "reply is" : "replies are"} deleted too.` : undefined}
        onCancel={() => setConfirming(false)}
      >
        <button type="button" role="menuitem" disabled={busy} className={confirmDeleteBtn} onClick={act(onDelete)}>
          Yes, delete
        </button>
      </ConfirmDelete>
    );
  }

  return (
    <>
      {status !== "spam" ? (
        <button type="button" role="menuitem" className={menuItem} onClick={act(onReply)}>
          <Reply size={15} aria-hidden="true" className="text-muted" /> Reply
        </button>
      ) : null}
      {status === "approved" ? (
        <>
          <a
            href={`/blog/${c.postSlug}#comment-${c.id}`}
            target="_blank"
            rel="noopener"
            role="menuitem"
            className={menuItem}
            onClick={() => close()}
          >
            <ExternalLink size={15} aria-hidden="true" className="text-muted" /> View on post ↗
          </a>
          <button type="button" role="menuitem" className={menuItem} onClick={act(() => onStatus("pending"))}>
            <Undo2 size={15} aria-hidden="true" className="text-muted" /> Unapprove
          </button>
        </>
      ) : null}
      {status === "pending" ? (
        <button type="button" role="menuitem" className={menuItem} onClick={act(() => onStatus("approved"))}>
          <Check size={15} aria-hidden="true" className="text-muted" /> Approve
        </button>
      ) : null}
      {status === "spam" ? (
        <button type="button" role="menuitem" className={menuItem} onClick={act(() => onStatus("pending"))}>
          <ShieldCheck size={15} aria-hidden="true" className="text-muted" /> Not spam
        </button>
      ) : c.isAuthor ? null : (
        <button type="button" role="menuitem" className={menuItem} onClick={act(() => onStatus("spam"))}>
          <ShieldAlert size={15} aria-hidden="true" className="text-muted" /> Mark as spam
        </button>
      )}
      <div className="my-1 border-t border-line" role="separator" />
      <button type="button" role="menuitem" className={`${menuItem} text-red-800`} onClick={() => setConfirming(true)}>
        <Trash2 size={15} aria-hidden="true" /> Delete
      </button>
    </>
  );
}

function ReplyBox({
  name,
  approves,
  busy,
  error,
  onCancel,
  onSend,
}: {
  name: string;
  approves: boolean;
  busy: boolean;
  error?: string;
  onCancel: () => void;
  onSend: (body: string) => void;
}) {
  const [body, setBody] = useState("");
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSend(body);
      }}
      className="max-w-[760px]"
    >
      <label htmlFor="admin-reply" className="mb-1.5 block text-sm font-semibold">
        Reply to {name}
      </label>
      <textarea
        id="admin-reply"
        value={body}
        onChange={(e) => setBody(e.target.value)}
        onKeyDown={(e) => e.key === "Escape" && onCancel()}
        rows={4}
        maxLength={COMMENT_LIMITS.body}
        autoFocus
        className="w-full resize-y rounded-lg border border-line bg-white px-3 py-2.5 text-base leading-relaxed"
      />
      <p className="mb-3 mt-1 text-xs text-muted">
        Published straight away as the author{approves ? ", and approves this comment" : ""}.
      </p>
      {error ? (
        <p role="alert" className="mb-3 mt-0 text-sm font-semibold text-red-800">
          {error}
        </p>
      ) : null}
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={busy || body.trim().length < COMMENT_LIMITS.minBody}
          className="inline-flex min-h-10 items-center rounded-lg bg-ink px-4 text-sm font-semibold text-ivory disabled:opacity-50"
        >
          {busy ? "Posting…" : "Post reply"}
        </button>
        <button type="button" onClick={onCancel} className="inline-flex min-h-10 items-center rounded-lg border border-line bg-white px-4 text-sm font-semibold">
          Cancel
        </button>
      </div>
    </form>
  );
}
