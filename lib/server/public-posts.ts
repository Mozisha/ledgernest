import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { Post, PostFilters, PostSummary } from "@/lib/blog/post-types";
import { hasDb } from "./db";
import { getPostBySlug, queryPosts, tagCounts } from "./posts";

// Cached reads for the public site. Everything is tagged "posts" and kept
// until a create, update or delete calls revalidateTag("posts").

export const POSTS_TAG = "posts";

async function safe<T>(fallback: T, fn: () => Promise<T>): Promise<T> {
  if (!hasDb()) return fallback;
  try {
    return await fn();
  } catch (err) {
    console.error("[posts] database read failed:", err);
    return fallback;
  }
}

const emptyList = (f: PostFilters) => ({
  posts: [] as PostSummary[],
  total: 0,
  page: 1,
  perPage: f.perPage ?? 20,
  pages: 1,
});

export async function getPublishedPost(slug: string): Promise<Post | null> {
  "use cache";
  cacheTag(POSTS_TAG);
  cacheLife("max");
  return safe(null, () => getPostBySlug(slug, true));
}

export async function listPublishedPosts(filters: Omit<PostFilters, "status"> = {}) {
  "use cache";
  cacheTag(POSTS_TAG);
  cacheLife("max");
  return safe(emptyList(filters), async () => {
    const r = await queryPosts({ ...filters, status: "published" });
    return { posts: r.posts, total: r.total, page: r.page, perPage: r.perPage, pages: r.pages };
  });
}

/** All published posts (summaries), newest first. */
export async function allPublished() {
  return (await listPublishedPosts({ perPage: 100 })).posts;
}

export async function getPublishedTags() {
  "use cache";
  cacheTag(POSTS_TAG);
  cacheLife("max");
  return safe([] as { tag: string; count: number }[], () => tagCounts("published"));
}
