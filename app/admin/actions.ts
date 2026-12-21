"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { redirect } from "next/navigation";
import type { CommentStatus } from "@/lib/blog/comment-types";
import type { PostInput, PostStatus } from "@/lib/blog/post-types";
import { adminReply, COMMENTS_TAG, deleteComment, setCommentStatus } from "@/lib/server/comments";
import { checkCredentials, createSession, destroySession, requireAdmin } from "@/lib/server/auth";
import { createPost, deletePost, updatePost, type FieldErrors } from "@/lib/server/posts";
import { POSTS_TAG } from "@/lib/server/public-posts";
import { createTopic, deleteTopic, moveTopic, renameTopic, TOPICS_TAG } from "@/lib/server/topics";

// expire: 0 so the public pages show the change on the very next visit.
const refreshSite = () => revalidateTag(POSTS_TAG, { expire: 0 });

export async function login(_prev: { error: string } | null, form: FormData) {
  const email = String(form.get("email") || "");
  const password = String(form.get("password") || "");
  if (!checkCredentials(email, password)) {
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
