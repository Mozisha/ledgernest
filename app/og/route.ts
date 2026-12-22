import sharp from "sharp";

/**
 * GET /og?src=/images/hero.jpg  →  the image as a 1200×630 JPEG for link previews (WhatsApp, LinkedIn, Facebook,
 * X, Slack, iMessage). WhatsApp skips thumbnails over about 300 KB and the others crop to 1.91:1, so every shared
 * page points its og:image here instead of at the original photo.
 *
 * Only the site's own images and blog uploads (Vercel Blob) are accepted, so this can't be used to fetch or
 * resize anything else.
 */
const WIDTH = 1200;
const HEIGHT = 630;

function allowed(src: string): URL | null {
  if (/^\/images\/[\w./-]+\.(jpe?g|png|webp|avif)$/i.test(src) && !src.includes("..")) return null; // local, handled below
  try {
    const u = new URL(src);
    if (u.protocol === "https:" && u.hostname.endsWith(".public.blob.vercel-storage.com")) return u;
  } catch {}
  throw new Error("not allowed");
}

export async function GET(request: Request) {
  const src = new URL(request.url).searchParams.get("src") || "";
  let url: URL;
  try {
    url = allowed(src) ?? new URL(src, request.url);
  } catch {
    return new Response("Image not allowed", { status: 400 });
  }

  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(10_000) });
    if (!res.ok) return new Response("Image not found", { status: 404 });
    const jpeg = await sharp(Buffer.from(await res.arrayBuffer()))
      .rotate() // respect phone-camera orientation
      .resize(WIDTH, HEIGHT, { fit: "cover", position: "attention" })
      .flatten({ background: "#ffffff" })
      .jpeg({ quality: 78, mozjpeg: true, progressive: true })
      .toBuffer();
    return new Response(new Uint8Array(jpeg), {
      headers: {
        "Content-Type": "image/jpeg",
        "Content-Length": String(jpeg.length),
        // Cached by browsers for a day and by Vercel's CDN for a week; a new photo gets a new address anyway.
        "Cache-Control": "public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400",
      },
    });
  } catch (err) {
    console.error("[og] failed:", src, err instanceof Error ? err.message : err);
    return new Response("Could not make the preview image", { status: 502 });
  }
}
