import { revalidateTag } from "next/cache";
import { publicView } from "@/lib/blog/post-types";
import { adminFromRequest } from "@/lib/server/auth";
import { deletePost, getPostById, getPostBySlug, updatePost } from "@/lib/server/posts";
import { POSTS_TAG } from "@/lib/server/public-posts";

// /api/posts/:id — :id is the numeric id, or the slug for GET.

const unauthorized = () => Response.json({ error: "Unauthorized" }, { status: 401 });
const dbDown = (err: unknown) => {
  console.error("[api] database call failed:", err);
  return Response.json({ error: "Database unavailable" }, { status: 503 });
};
const notFound = () => Response.json({ error: "Not found" }, { status: 404 });

export async function GET(request: Request, ctx: RouteContext<"/api/posts/[id]">) {
  const { id } = await ctx.params;
  const admin = await adminFromRequest(request);
  const post = await (/^\d+$/.test(id) ? getPostById(Number(id)) : getPostBySlug(id, !admin)).catch(dbDown);
  if (post instanceof Response) return post;
  if (!post || (!admin && post.status !== "published")) return notFound();
  return Response.json({ post: admin ? post : publicView(post) });
}

/** PATCH: update the fields given; the rest stay as they are. */
export async function PATCH(request: Request, ctx: RouteContext<"/api/posts/[id]">) {
  const admin = await adminFromRequest(request);
  if (!admin) return unauthorized();
  const { id } = await ctx.params;
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") return Response.json({ error: "Send a JSON body" }, { status: 400 });
  const r = await updatePost(Number(id), body, admin.email).catch(dbDown);
  if (r instanceof Response) return r;
  if (!r.ok) return "notFound" in r ? notFound() : Response.json({ errors: r.errors }, { status: 422 });
  revalidateTag(POSTS_TAG, { expire: 0 });
  return Response.json({ post: r.post });
}

export async function DELETE(request: Request, ctx: RouteContext<"/api/posts/[id]">) {
  if (!(await adminFromRequest(request))) return unauthorized();
  const { id } = await ctx.params;
  const deleted = await deletePost(Number(id)).catch(dbDown);
  if (deleted instanceof Response) return deleted;
  if (!deleted) return notFound();
  revalidateTag(POSTS_TAG, { expire: 0 });
  return new Response(null, { status: 204 });
}
