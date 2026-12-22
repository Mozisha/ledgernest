"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import type { CommentStatus } from "@/lib/blog/comment-types";
import type { PostInput, PostStatus } from "@/lib/blog/post-types";
import { adminReply, COMMENTS_TAG, deleteComment, setCommentStatus } from "@/lib/server/comments";
import {
  checkCredentials,
  consumePasswordReset,
  createPasswordReset,
  createSession,
  destroySession,
  passwordProblem,
  requireAdmin,
  resetLinkMinutes,
  setAdminPassword,
} from "@/lib/server/auth";
import { emailConfigured, escapeHtml, sendEmail } from "@/lib/server/email";
import { site } from "@/lib/site";
import { createPost, deletePost, updatePost, type FieldErrors } from "@/lib/server/posts";
import { POSTS_TAG } from "@/lib/server/public-posts";
import { createTopic, deleteTopic, moveTopic, renameTopic, TOPICS_TAG } from "@/lib/server/topics";

// expire: 0 so the public pages show the change on the very next visit.
const refreshSite = () => revalidateTag(POSTS_TAG, { expire: 0 });

export async function login(_prev: { error: string } | null, form: FormData) {
  const email = String(form.get("email") || "");
  const password = String(form.get("password") || "");
  let ok = false;
  try {
    ok = await checkCredentials(email, password);
  } catch (err) {
    console.error("[admin] login check failed:", err);
    return { error: "Couldn't check your password right now. Please try again in a minute." };
  }
  if (!ok) {
    await new Promise((r) => setTimeout(r, 600)); // slow down guessing
    return { error: "That email and password don't match." };
  }
  await createSession(email);
  const next = String(form.get("next") || "");
  redirect(next.startsWith("/admin") ? next : "/admin");
}

export async function logout() {
  await destroySession();
  redirect("/admin/login");
}

/* -------------------------------------------------------------- passwords */

export type PasswordFormState = { error?: string; done?: string } | null;

/**
 * The address reset links point to: the site being used (so it works on the Vercel address and locally too), but
 * only if it's one of ours, so a forged Host header can't send an admin a link to someone else's site.
 */
async function siteOrigin() {
  const h = await headers();
  const host = h.get("x-forwarded-host") || h.get("host") || "";
  const proto = h.get("x-forwarded-proto") || (host.startsWith("localhost") ? "http" : "https");
  const ours =
    host === new URL(site.url).host ||
    /^localhost(:\d+)?$/.test(host) ||
    /^127\.0\.0\.1(:\d+)?$/.test(host) ||
    /^ledgernest[\w-]*\.vercel\.app$/.test(host);
  return ours ? `${proto}://${host}` : site.url;
}

/** "Forgot password?": emails a one-time reset link. The answer never says whether the email is an admin's. */
export async function requestPasswordReset(_prev: PasswordFormState, form: FormData): Promise<PasswordFormState> {
  const email = String(form.get("email") || "").trim();
  if (!/^\S+@\S+\.\S+$/.test(email)) return { error: "Enter the email address you sign in with." };
  if (!emailConfigured()) {
    return { error: "Password reset emails aren't set up on this site yet. Ask your web developer to reset it for you." };
  }
  const sent = { done: `If ${email} belongs to an admin, a reset link is on its way. It works once, for ${resetLinkMinutes} minutes. Check your spam folder if it doesn't arrive.` };
  try {
    const token = await createPasswordReset(email);
    if (token) {
      const link = `${await siteOrigin()}/admin/reset?token=${token}`;
      await sendEmail({
        to: [email],
        subject: `Reset your ${site.name} admin password`,
        text: `Someone (hopefully you) asked to reset the password for the ${site.name} blog admin.\n\nChoose a new password here (the link works once, for ${resetLinkMinutes} minutes):\n${link}\n\nIf you didn't ask for this, ignore this email; your password hasn't changed.`,
        html: `<p>Someone (hopefully you) asked to reset the password for the ${escapeHtml(site.name)} blog admin.</p>
<p><a href="${escapeHtml(link)}" style="display:inline-block;padding:12px 18px;background:#1b5257;color:#fff;border-radius:8px;text-decoration:none;font-weight:600">Choose a new password</a></p>
<p style="color:#6b6b72">The link works once, for ${resetLinkMinutes} minutes. If you didn't ask for this, ignore this email; your password hasn't changed.</p>`,
      });
    } else {
      await new Promise((r) => setTimeout(r, 400)); // similar timing whether or not an email was sent
    }
  } catch (err) {
    console.error("[admin] reset request failed:", err);
  }
  return sent;
}

/** The page the reset link opens: sets the new password and signs the admin in. */
export async function resetPassword(_prev: PasswordFormState, form: FormData): Promise<PasswordFormState> {
  const token = String(form.get("token") || "");
  const password = String(form.get("password") || "");
  if (password !== String(form.get("confirm") || "")) return { error: "The two passwords don't match." };
  const problem = passwordProblem(password);
  if (problem) return { error: problem };
  let email: string | null = null;
  try {
    email = await consumePasswordReset(token, password);
  } catch (err) {
    console.error("[admin] reset failed:", err);
    return { error: "Couldn't save your new password. Please try again in a minute." };
  }
  if (!email) return { error: "This reset link has expired or has already been used. Ask for a new one." };
  await createSession(email);
  redirect("/admin?password=reset");
}

/** Change password, for a signed-in admin. Other devices are signed out; this one stays signed in. */
export async function changePassword(_prev: PasswordFormState, form: FormData): Promise<PasswordFormState> {
  const admin = await requireAdmin();
  const current = String(form.get("current") || "");
  const password = String(form.get("password") || "");
  if (password !== String(form.get("confirm") || "")) return { error: "The two new passwords don't match." };
  const problem = passwordProblem(password, admin.email);
  if (problem) return { error: problem };
  if (password === current) return { error: "Choose a password different from your current one." };
  try {
    if (!(await checkCredentials(admin.email, current))) {
      await new Promise((r) => setTimeout(r, 600));
      return { error: "Your current password isn't right." };
    }
    await setAdminPassword(admin.email, password);
    await createSession(admin.email);
  } catch (err) {
    console.error("[admin] password change failed:", err);
    return { error: "Couldn't save your new password. Please try again in a minute." };
  }
  return { done: "Password changed. You've been signed out on your other devices." };
}

export type SaveResult =
  | { ok: true; id: number; slug: string; status: PostStatus; updatedAt: string }
  | { ok: false; errors: FieldErrors };

export async function savePost(id: number | null, input: PostInput): Promise<SaveResult> {
  const admin = await requireAdmin();
  try {
    const r = id ? await updatePost(id, input, admin.email) : await createPost(input, admin.email);
    if (!r.ok) return { ok: false, errors: r.errors };
    refreshSite();
    return { ok: true, id: r.post.id, slug: r.post.slug, status: r.post.status, updatedAt: r.post.updatedAt };
  } catch (err) {
    console.error("[admin] save failed:", err);
    return { ok: false, errors: { form: "Couldn't save. Check the database connection and try again." } };
  }
}

export async function setPostStatus(form: FormData) {
  const admin = await requireAdmin();
  const id = Number(form.get("id"));
  const status = form.get("status") === "published" ? "published" : "draft";
  await updatePost(id, { status }, admin.email);
  refreshSite();
}

export async function removePost(form: FormData) {
  await requireAdmin();
  await deletePost(Number(form.get("id")));
  refreshSite();
  if (form.get("redirect")) redirect("/admin");
}

/* ---------------------------------------------------------------- topics */

export type TopicResult = { ok: true } | { ok: false; error: string };

// Posts carry their topic's name, so a topic change refreshes both caches.
function refreshTopics() {
  revalidateTag(TOPICS_TAG, { expire: 0 });
  refreshSite();
}

async function topicAction(fn: (by: string) => Promise<TopicResult>): Promise<TopicResult> {
  const admin = await requireAdmin();
  try {
    const r = await fn(admin.email);
    if (r.ok) refreshTopics();
    return r;
  } catch (err) {
    console.error("[admin] topic change failed:", err);
    return { ok: false, error: "Couldn't save. Check the database connection and try again." };
  }
}

export async function addTopic(name: string) {
  return topicAction((by) => createTopic(name, by));
}

export async function saveTopicName(slug: string, name: string) {
  return topicAction((by) => renameTopic(slug, name, by));
}

export async function reorderTopic(slug: string, dir: -1 | 1) {
  return topicAction((by) => moveTopic(slug, dir === -1 ? -1 : 1, by));
}

export async function removeTopic(slug: string) {
  return topicAction(() => deleteTopic(slug));
}

/* -------------------------------------------------------------- comments */

export type CommentActionResult = { ok: true } | { ok: false; error: string };

async function commentAction(fn: (by: string) => Promise<CommentActionResult>): Promise<CommentActionResult> {
  const admin = await requireAdmin();
  try {
    const r = await fn(admin.email);
    if (r.ok) {
      revalidateTag(COMMENTS_TAG, { expire: 0 });
      revalidatePath("/admin", "layout");
    }
    return r;
  } catch (err) {
    console.error("[admin] comment change failed:", err);
    return { ok: false, error: "Couldn't save. Check the database connection and try again." };
  }
}

const gone = { ok: false as const, error: "That comment no longer exists." };

export async function moderateComment(id: number, status: CommentStatus) {
  const s: CommentStatus = status === "approved" || status === "spam" ? status : "pending";
  return commentAction(async (by) => ((await setCommentStatus(Number(id), s, by)) ? { ok: true } : gone));
}

export async function removeComment(id: number) {
  return commentAction(async () => ((await deleteComment(Number(id))) ? { ok: true } : gone));
}

export async function replyToComment(parentId: number, body: string) {
  return commentAction((by) => adminReply(Number(parentId), body, by));
}
