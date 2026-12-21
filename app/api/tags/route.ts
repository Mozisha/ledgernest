import { adminFromRequest } from "@/lib/server/auth";
import { tagCounts } from "@/lib/server/posts";

/** GET /api/tags: tags with post counts (published posts; all posts for the admin). */
export async function GET(request: Request) {
  const admin = await adminFromRequest(request);
  try {
    return Response.json({ tags: await tagCounts(admin ? "all" : "published") });
  } catch (err) {
    console.error("[api] tags failed:", err);
    return Response.json({ error: "Database unavailable" }, { status: 503 });
  }
}
