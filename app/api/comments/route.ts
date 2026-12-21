import { hashIp, submitComment } from "@/lib/server/comments";
import { hasDb } from "@/lib/server/db";

// POST /api/comments { postId, parentId?, name, email, body, website, elapsed }
// Stores a reader's comment as "pending" for an admin to approve.

const sameOrigin = (request: Request) => {
  const origin = request.headers.get("origin");
  if (!origin) return true; // same-origin fetches in some browsers omit it for POST
  try {
    return new URL(origin).host === new URL(request.url).host;
  } catch {
    return false;
  }
};

const ok = () =>
  Response.json({ ok: true, message: "Thank you! Your comment will appear once it has been approved." }, { status: 201 });

export async function POST(request: Request) {
  if (!sameOrigin(request)) return Response.json({ ok: false, message: "Not allowed." }, { status: 403 });
  if (!hasDb()) return Response.json({ ok: false, message: "Comments are unavailable right now." }, { status: 503 });

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body || typeof body !== "object") {
    return Response.json({ ok: false, message: "Something went wrong. Please try again." }, { status: 400 });
  }

  // Bot traps: a hidden field people never fill, and forms sent impossibly fast.
  // Pretend it worked so bots learn nothing.
  if (body.website) return ok();
  if (typeof body.elapsed === "number" && body.elapsed < 3000) return ok();

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "local";
  try {
    const r = await submitComment(
      { postId: body.postId, parentId: body.parentId, name: body.name, email: body.email, body: body.body },
      { ipHash: hashIp(ip), userAgent: request.headers.get("user-agent") || "" },
    );
    if (!r.ok) return Response.json({ ok: false, message: r.message, field: r.field }, { status: r.status });
    return ok();
  } catch (err) {
    console.error("[comments] submit failed:", err);
    return Response.json({ ok: false, message: "We couldn't save your comment. Please try again in a minute." }, { status: 500 });
  }
}
