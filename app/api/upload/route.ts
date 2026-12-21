import { put } from "@vercel/blob";
import { adminFromRequest } from "@/lib/server/auth";

// POST /api/upload (admin only): multipart form with a "file" image.
// Stores it in Vercel Blob and returns its public URL.

const MAX_BYTES = 4 * 1024 * 1024; // Vercel functions accept bodies up to 4.5 MB
const TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"]);

export async function POST(request: Request) {
  if (!(await adminFromRequest(request))) return Response.json({ error: "Unauthorized" }, { status: 401 });
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return Response.json(
      { error: "Image uploads aren't set up yet (BLOB_READ_WRITE_TOKEN). Paste an image link instead." },
      { status: 503 },
    );
  }

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return Response.json({ error: "Choose an image to upload." }, { status: 400 });
  if (!TYPES.has(file.type)) return Response.json({ error: "Use a JPG, PNG, WebP, GIF or AVIF image." }, { status: 415 });
  if (file.size > MAX_BYTES) return Response.json({ error: "Images must be 4 MB or smaller." }, { status: 413 });

  const name = file.name.toLowerCase().replace(/[^a-z0-9.]+/g, "-").slice(-60) || "image";
  const blob = await put(`blog/${name}`, file, { access: "public", addRandomSuffix: true, contentType: file.type });
  return Response.json({ url: blob.url });
}
