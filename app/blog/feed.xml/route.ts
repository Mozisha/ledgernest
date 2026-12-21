import { allPublished } from "@/lib/server/public-posts";
import { site } from "@/lib/site";

// RSS 2.0 feed of published blogs, newest first. Mailchimp's "RSS to email"
// campaign reads this and emails any item whose pubDate is newer than its last send.

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
const cdata = (s: string) => `<![CDATA[${s.replace(/]]>/g, "]]]]><![CDATA[>")}]]>`;
const abs = (u: string) => (/^https?:\/\//i.test(u) ? u : `${site.url}${u.startsWith("/") ? "" : "/"}${u}`);

function imageType(u: string) {
  const ext = u.split("?")[0].split(".").pop()?.toLowerCase();
  return ({ png: "image/png", webp: "image/webp", gif: "image/gif", avif: "image/avif" } as Record<string, string>)[ext ?? ""] ?? "image/jpeg";
}

export async function GET() {
  const posts = (await allPublished()).filter((p) => p.publishedAt).slice(0, 30);

  const items = posts.map((p) => {
    const link = p.externalUrl || `${site.url}/blog/${p.slug}`;
    const img = p.coverImage ? abs(p.coverImage) : null;
    const topic = p.topicName;
    const html = [
      img ? `<p><a href="${esc(link)}"><img src="${esc(img)}" alt="" style="max-width:100%;height:auto;border-radius:12px" /></a></p>` : "",
      p.excerpt ? `<p>${esc(p.excerpt)}</p>` : "",
      `<p><a href="${esc(link)}">Read the article &rarr;</a></p>`,
    ].join("");
    return [
      "<item>",
      `<title>${esc(p.title)}</title>`,
      `<link>${esc(link)}</link>`,
      `<guid isPermaLink="false">ledgernest-post-${p.id}</guid>`,
      `<pubDate>${new Date(p.publishedAt!).toUTCString()}</pubDate>`,
      `<dc:creator>${esc(site.author)}</dc:creator>`,
      topic ? `<category>${esc(topic)}</category>` : "",
      ...p.tags.map((t) => `<category>${esc(t)}</category>`),
      `<description>${esc(p.excerpt || p.title)}</description>`,
      `<content:encoded>${cdata(html)}</content:encoded>`,
      img ? `<media:content url="${esc(img)}" medium="image" type="${imageType(img)}" />` : "",
      img ? `<enclosure url="${esc(img)}" length="0" type="${imageType(img)}" />` : "",
      "</item>",
    ].filter(Boolean).join("");
  });

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:media="http://search.yahoo.com/mrss/">
<channel>
<title>${esc(`${site.name} blog`)}</title>
<link>${site.url}/blog</link>
<atom:link href="${site.url}/blog/feed.xml" rel="self" type="application/rss+xml" />
<description>${esc(site.description)}</description>
<language>en-GB</language>
<image><url>${site.url}/images/logo-gold.png</url><title>${esc(site.name)}</title><link>${site.url}</link></image>
${posts[0] ? `<lastBuildDate>${new Date(posts[0].publishedAt!).toUTCString()}</lastBuildDate>` : ""}
${items.join("\n")}
</channel>
</rss>`;

  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8", "Cache-Control": "public, max-age=0, s-maxage=300" },
  });
}
