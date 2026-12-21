import "server-only";
import { createHash } from "node:crypto";
import { cacheLife, cacheTag } from "next/cache";
import { after } from "next/server";
import {
  COMMENT_LIMITS as L,
  type AdminComment,
  type CommentStatus,
  type CommentThread,
  type PublicComment,
} from "@/lib/blog/comment-types";
import { site } from "@/lib/site";
import { adminEmails } from "./auth";
import { hasDb, sql } from "./db";
import { emailConfigured, escapeHtml, sendEmail } from "./email";

// Reader comments: storage, spam checks, moderation and notifications.

export const COMMENTS_TAG = "comments";

type Row = Record<string, unknown>;
const iso = (v: unknown) => new Date(v as string).toISOString();

function toPublic(r: Row): PublicComment {
  return {
    id: Number(r.id),
    parentId: r.parent_id == null ? null : Number(r.parent_id),
    replyToName: (r.reply_to_name as string) || null,
    authorName: String(r.author_name),
    body: String(r.body),
    isAuthor: !!r.is_author,
    createdAt: iso(r.created_at),
  };
}

/* ------------------------------------------------------------------ reads */

/**
 * Approved comments for a post, as threads (oldest first). A reply shows only
 * while the comment it sits under is approved. Cached until a moderation change.
 */
export async function getApprovedComments(postId: number): Promise<CommentThread[]> {
  "use cache";
  cacheTag(COMMENTS_TAG);
  cacheLife("max");
  if (!hasDb()) return [];
  try {
    const rows = (await sql()`
      SELECT c.id, c.parent_id, c.reply_to_name, c.author_name, c.body, c.is_author, c.created_at
      FROM comments c
      LEFT JOIN comments p ON p.id = c.parent_id
      WHERE c.post_id = ${postId} AND c.status = 'approved'
        AND (c.parent_id IS NULL OR p.status = 'approved')
      ORDER BY c.created_at ASC, c.id ASC`) as Row[];
    const threads = new Map<number, CommentThread>();
    for (const c of rows.map(toPublic)) if (c.parentId == null) threads.set(c.id, { ...c, replies: [] });
    for (const c of rows.map(toPublic)) if (c.parentId != null) threads.get(c.parentId)?.replies.push(c);
    return [...threads.values()];
  } catch (err) {
    console.error("[comments] read failed:", err);
    return [];
  }
}

/* ------------------------------------------------------------- submitting */

export type SubmitInput = {
  postId: unknown;
  parentId?: unknown;
  name: unknown;
  email: unknown;
  body: unknown;
};

export type SubmitResult =
  | { ok: true }
  | { ok: false; status: number; message: string; field?: "name" | "email" | "body" };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const URLISH = /\b(?:https?:\/\/|www\.)\S+/gi;

/** One-way, salted hash of the visitor's address: enough to rate-limit, not to identify. */
export function hashIp(ip: string) {
  return createHash("sha256")
    .update(`${process.env.SESSION_SECRET || "ledgernest-blog"}:${ip}`)
    .digest("hex")
    .slice(0, 32);
}

const clean = (v: unknown, max: number) =>
  (typeof v === "string" ? v : "")
    .normalize("NFC")
    // strip control characters except tab and newline
    .replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, "")
    .replace(/\r\n?/g, "\n")
    .trim()
    .slice(0, max);

/** Validates and stores a reader's comment as "pending". */
export async function submitComment(
  input: SubmitInput,
  meta: { ipHash: string; userAgent: string },
): Promise<SubmitResult> {
  const postId = Number(input.postId);
  const parentId = input.parentId == null || input.parentId === "" ? null : Number(input.parentId);
  const name = clean(input.name, L.name).replace(/\s+/g, " ");
  const email = clean(input.email, L.email).toLowerCase();
  const body = clean(input.body, L.body + 1).replace(/\n{3,}/g, "\n\n");

  if (!Number.isInteger(postId) || (parentId !== null && !Number.isInteger(parentId))) {
    return { ok: false, status: 400, message: "Something went wrong. Please reload the page and try again." };
  }
  if (!name) return { ok: false, status: 400, field: "name", message: "Please add your name." };
  if (!EMAIL.test(email)) return { ok: false, status: 400, field: "email", message: "Please enter a valid email address." };
  if (body.length < L.minBody) return { ok: false, status: 400, field: "body", message: "Please write a comment." };
  if (body.length > L.body) {
    return { ok: false, status: 400, field: "body", message: `Please keep comments under ${L.body} characters.` };
  }
  if ((body.match(URLISH) || []).length > L.maxLinks) {
    return { ok: false, status: 400, field: "body", message: `Please include no more than ${L.maxLinks} links.` };
  }

  const db = sql();

  // Rate limits, counted in the database so they hold across server instances.
  const [{ by_ip, by_email }] = (await db`
    SELECT
      COUNT(*) FILTER (WHERE ip_hash = ${meta.ipHash} AND created_at > NOW() - INTERVAL '10 minutes')::int AS by_ip,
      COUNT(*) FILTER (WHERE author_email = ${email} AND created_at > NOW() - INTERVAL '1 hour')::int AS by_email
    FROM comments
    WHERE created_at > NOW() - INTERVAL '1 hour'`) as { by_ip: number; by_email: number }[];
  if (by_ip >= 5 || by_email >= 10) {
    return { ok: false, status: 429, message: "You've commented a lot in a short time. Please wait a few minutes." };
  }

  const post = ((await db`
    SELECT id, title, slug FROM posts
    WHERE id = ${postId} AND status = 'published' AND comments_open AND external_url IS NULL`) as Row[])[0];
  if (!post) return { ok: false, status: 403, message: "Comments are closed on this post." };

  let replyToName: string | null = null;
  let rootId: number | null = null;
  if (parentId !== null) {
    const parent = ((await db`
      SELECT id, parent_id, author_name FROM comments
      WHERE id = ${parentId} AND post_id = ${postId} AND status = 'approved'`) as Row[])[0];
    if (!parent) return { ok: false, status: 404, message: "That comment is no longer available to reply to." };
    // Replies are kept one level deep: a reply to a reply joins the same thread.
    rootId = parent.parent_id == null ? Number(parent.id) : Number(parent.parent_id);
    replyToName = String(parent.author_name);
  }

  const dup = (await db`
    SELECT 1 FROM comments
    WHERE post_id = ${postId} AND author_email = ${email} AND body = ${body}
      AND created_at > NOW() - INTERVAL '1 day'`) as Row[];
  if (dup.length) return { ok: false, status: 409, message: "You've already sent this comment. It's waiting for approval." };

  const [row] = (await db`
    INSERT INTO comments (post_id, parent_id, reply_to_name, author_name, author_email, body, ip_hash, user_agent)
    VALUES (${postId}, ${rootId}, ${replyToName}, ${name}, ${email}, ${body}, ${meta.ipHash}, ${meta.userAgent.slice(0, 300)})
    RETURNING id`) as Row[];

  // Email admins after the response is sent, so the reader isn't kept waiting.
  const note = {
    id: Number(row.id),
    postTitle: String(post.title),
    postSlug: String(post.slug),
    name,
    email,
    body,
    replyToName,
  };
  after(() => notifyAdmins(note));
  return { ok: true };
}

async function notifyAdmins(c: {
  id: number;
  postTitle: string;
  postSlug: string;
  name: string;
  email: string;
  body: string;
  replyToName: string | null;
}) {
  if (!emailConfigured()) return;
  const to = (process.env.COMMENT_NOTIFY_TO || "").split(",").map((s) => s.trim()).filter(Boolean);
  const recipients = to.length ? to : adminEmails();
  if (!recipients.length) return;
  const review = `${site.url}/admin/comments`;
  const what = c.replyToName ? `replied to ${c.replyToName} on` : "commented on";
  await sendEmail({
    to: recipients,
    replyTo: c.email,
    subject: `New comment waiting: ${c.postTitle}`,
    text: `${c.name} (${c.email}) ${what} “${c.postTitle}”:\n\n${c.body}\n\nApprove or remove it: ${review}`,
    html: `<p><strong>${escapeHtml(c.name)}</strong> (${escapeHtml(c.email)}) ${what} <a href="${site.url}/blog/${escapeHtml(c.postSlug)}">${escapeHtml(c.postTitle)}</a>:</p>
<blockquote style="margin:16px 0;padding:12px 16px;border-left:3px solid #1b5257;background:#f4f4f5;white-space:pre-wrap">${escapeHtml(c.body)}</blockquote>
<p><a href="${review}" style="display:inline-block;padding:10px 16px;background:#151517;color:#fff;border-radius:8px;text-decoration:none">Review comments</a></p>`,
  });
}

/* ------------------------------------------------------------ moderation */

export async function commentCounts() {
  const rows = (await sql()`SELECT status, COUNT(*)::int AS n FROM comments GROUP BY status`) as Row[];
  const out: Record<CommentStatus, number> = { pending: 0, approved: 0, spam: 0 };
  for (const r of rows) out[r.status as CommentStatus] = Number(r.n);
  return out;
}

export async function listCommentsForAdmin(opts: { status: CommentStatus; page: number; perPage: number }) {
  const page = Math.max(1, Math.floor(opts.page) || 1);
  const perPage = Math.min(100, Math.max(1, opts.perPage));
  const rows = (await sql().query(
    `SELECT c.*, p.title AS post_title, p.slug AS post_slug,
            (SELECT COUNT(*)::int FROM comments r WHERE r.parent_id = c.id) AS reply_count,
            COUNT(*) OVER()::int AS total_count
     FROM comments c JOIN posts p ON p.id = c.post_id
     WHERE c.status = $1
     ORDER BY c.created_at ${opts.status === "pending" ? "ASC" : "DESC"}, c.id
     LIMIT $2 OFFSET $3`,
    [opts.status, perPage, (page - 1) * perPage],
  )) as Row[];
  const total = rows.length ? Number(rows[0].total_count) : 0;
  const comments: AdminComment[] = rows.map((r) => ({
    ...toPublic(r),
    authorEmail: String(r.author_email),
    status: r.status as CommentStatus,
    postId: Number(r.post_id),
    postTitle: String(r.post_title),
    postSlug: String(r.post_slug),
    adminEmail: (r.admin_email as string) || null,
    moderatedBy: (r.moderated_by as string) || null,
    replyCount: Number(r.reply_count),
  }));
  return { comments, total, page, perPage, pages: Math.max(1, Math.ceil(total / perPage)) };
}

export async function setCommentStatus(id: number, status: CommentStatus, by: string) {
  const rows = (await sql()`
    UPDATE comments SET status = ${status}, moderated_at = NOW(), moderated_by = ${by}
    WHERE id = ${id} RETURNING id`) as Row[];
  return rows.length > 0;
}

/** Deletes a comment and (for a top-level comment) its replies. */
export async function deleteComment(id: number) {
  const rows = (await sql()`DELETE FROM comments WHERE id = ${id} RETURNING id`) as Row[];
  return rows.length > 0;
}

/**
 * An admin's reply, published straight away under the author's name with an
 * "Author" badge. Replying also approves the comment being answered.
 */
export async function adminReply(parentId: number, rawBody: unknown, by: string): Promise<{ ok: true } | { ok: false; error: string }> {
  const body = clean(rawBody, L.body + 1).replace(/\n{3,}/g, "\n\n");
  if (body.length < L.minBody) return { ok: false, error: "Write a reply first." };
  if (body.length > L.body) return { ok: false, error: `Keep replies under ${L.body} characters.` };
  const db = sql();
  const parent = ((await db`SELECT id, post_id, parent_id, author_name, status FROM comments WHERE id = ${parentId}`) as Row[])[0];
  if (!parent) return { ok: false, error: "That comment no longer exists." };
  if (parent.status === "spam") return { ok: false, error: "Mark the comment as not spam before replying." };
  const rootId = parent.parent_id == null ? Number(parent.id) : Number(parent.parent_id);
  if (parent.status !== "approved" || rootId !== Number(parent.id)) {
    // Approve what is being answered (and its thread's top comment) so the reply is visible.
    await db`UPDATE comments SET status = 'approved', moderated_at = NOW(), moderated_by = ${by}
             WHERE id IN (${Number(parent.id)}, ${rootId}) AND status = 'pending'`;
  }
  await db`
    INSERT INTO comments (post_id, parent_id, reply_to_name, author_name, author_email, body, status, is_author,
                          admin_email, moderated_at, moderated_by)
    VALUES (${Number(parent.post_id)}, ${rootId}, ${String(parent.author_name)}, ${site.author}, ${by}, ${body},
            'approved', TRUE, ${by}, NOW(), ${by})`;
  return { ok: true };
}
