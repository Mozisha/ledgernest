import { revalidateTag } from "next/cache";
import type { PostFilters, PostStatus, SortKey } from "@/lib/blog/post-types";
import { publicView } from "@/lib/blog/post-types";
import { adminFromRequest } from "@/lib/server/auth";
import { createPost, queryPosts } from "@/lib/server/posts";
import { POSTS_TAG } from "@/lib/server/public-posts";

/**
 * GET /api/posts?q=&topic=&tag=&sort=newest|oldest|updated|title&page=&perPage=&status=
 * Anyone gets published posts. The admin may also ask for status=draft or status=all.
 */
export async function GET(request: Request) {
  const sp = new URL(request.url).searchParams;
  const admin = await adminFromRequest(request);
  const status = (sp.get("status") || "published") as PostStatus | "all";
  const filters: PostFilters = {
    status: admin ? status : "published",
    q: sp.get("q") || undefined,
    topic: sp.get("topic") || undefined,
    tag: sp.get("tag") || undefined,
    sort: (sp.get("sort") as SortKey) || undefined,
    page: Number(sp.get("page")) || undefined,
    perPage: Number(sp.get("perPage")) || undefined,
  };
  try {
    const { posts, total, page, perPage, pages } = await queryPosts(filters);
    return Response.json({ posts: admin ? posts : posts.map(publicView), total, page, perPage, pages });
  } catch (err) {
    console.error("[api] list failed:", err);
    return Response.json({ error: "Database unavailable" }, { status: 503 });
  }
}

function dbDown(err: unknown) {
  console.error("[api] write failed:", err);
  return Response.json({ error: "Database unavailable" }, { status: 503 });
}

/** POST /api/posts: create a post (admin only). Body: PostInput JSON. */
export async function POST(request: Request) {
  const admin = await adminFromRequest(request);
  if (!admin) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const body = await request.json().catch(() => null);
  const r = await createPost(body, admin.email).catch(dbDown);
  if (r instanceof Response) return r;
  if (!r.ok) return Response.json({ errors: r.errors }, { status: 422 });
  revalidateTag(POSTS_TAG, { expire: 0 });
  return Response.json({ post: r.post }, { status: 201 });
}
