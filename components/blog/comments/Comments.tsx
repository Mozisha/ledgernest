import { MessageCircle } from "lucide-react";
import type { CommentThread, PublicComment } from "@/lib/blog/comment-types";
import { formatDate } from "@/lib/blog/post-types";
import { CommentBody } from "./CommentBody";
import { CommentForm } from "./CommentForm";
import { ReplyButton } from "./ReplyButton";

const AVATAR_COLOURS = ["bg-nest-800", "bg-nest-900", "bg-[#5e5448]", "bg-[#7a5c2e]", "bg-[#3d4f6b]", "bg-[#6b3d55]"];

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "") + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase() || "?";
}

function colour(name: string) {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return AVATAR_COLOURS[h % AVATAR_COLOURS.length];
}

function Comment({ c, postId, open, small }: { c: PublicComment; postId: number; open: boolean; small?: boolean }) {
  return (
    <article id={`comment-${c.id}`} className="flex scroll-mt-28 gap-3.5" aria-labelledby={`comment-${c.id}-author`}>
      <div
        aria-hidden="true"
        className={`flex flex-none items-center justify-center rounded-full font-sans font-semibold text-white ${
          small ? "h-8 w-8 text-xs" : "h-10 w-10 text-sm"
        } ${c.isAuthor ? "bg-nest-900" : colour(c.authorName)}`}
      >
        {initials(c.authorName)}
      </div>
      <div className="min-w-0 flex-1">
        <div className="mb-1 flex flex-wrap items-center gap-x-2 gap-y-1 font-sans text-sm">
          <span id={`comment-${c.id}-author`} className="font-semibold text-ink">
            {c.authorName}
          </span>
          {c.isAuthor ? (
            <span className="rounded-full bg-nest-800 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-white">
              Author
            </span>
          ) : null}
          <a href={`#comment-${c.id}`} className="text-muted hover:underline">
            <time dateTime={c.createdAt}>{formatDate(c.createdAt)}</time>
          </a>
        </div>
        {c.replyToName && small ? (
          <p className="mb-1 mt-0 font-sans text-xs text-muted">Replying to {c.replyToName}</p>
        ) : null}
        <div className="text-[16px] leading-[1.65] text-ink md:text-[17px]">
          <CommentBody text={c.body} />
        </div>
        {open ? <ReplyButton postId={postId} parentId={c.id} authorName={c.authorName} /> : null}
      </div>
    </article>
  );
}

/** Comments under a blog post: count, form, then threads (server-rendered). */
export function Comments({ postId, threads, open }: { postId: number; threads: CommentThread[]; open: boolean }) {
  const total = threads.reduce((n, t) => n + 1 + t.replies.length, 0);
  if (!open && total === 0) return null;

  return (
    <section id="comments" aria-labelledby="comments-heading" className="mx-auto box-border max-w-[760px] scroll-mt-28 px-6 pb-6 pt-10">
      <h2 id="comments-heading" className="mb-2 mt-0 flex items-center gap-2.5 font-display text-[24px] font-semibold leading-[1.15]">
        <MessageCircle size={24} aria-hidden="true" className="text-nest-800" />
        {total ? `${total} ${total === 1 ? "comment" : "comments"}` : "Comments"}
      </h2>

      {open ? (
        <>
          <p className="mb-5 mt-0 font-sans text-[15px] text-muted">
            {total ? "Join the conversation." : "Be the first to share your thoughts."}
          </p>
          <div className="mb-10 rounded-xl border border-line bg-white p-5 md:p-6">
            <CommentForm postId={postId} />
          </div>
        </>
      ) : (
        <p className="mb-8 mt-0 font-sans text-[15px] text-muted">Comments are closed on this post.</p>
      )}

      {total ? (
        <ol className="m-0 list-none space-y-8 p-0">
          {threads.map((t) => (
            <li key={t.id}>
              <Comment c={t} postId={postId} open={open} />
              {t.replies.length ? (
                <ol className="m-0 mt-5 list-none space-y-5 border-l-2 border-line py-0 pl-5 md:ml-5">
                  {t.replies.map((r) => (
                    <li key={r.id}>
                      <Comment c={r} postId={postId} open={open} small />
                    </li>
                  ))}
                </ol>
              ) : null}
            </li>
          ))}
        </ol>
      ) : null}
    </section>
  );
}
