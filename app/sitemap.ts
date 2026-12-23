import type { MetadataRoute } from "next";
import { site } from "@/lib/site";
import { services } from "@/lib/services";
import { allPublished, getPublishedTags } from "@/lib/server/public-posts";
import { getTopics } from "@/lib/server/topics";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // How important each page is to search engines, relative to the rest of the site (0 to 1).
  const paths: [string, number][] = [
    ["", 1],
    ["/services", 0.9],
    ...services.map((s): [string, number] => [`/services/${s.slug}`, 0.9]),
    ["/pricing", 0.8],
    ["/contact", 0.8],
    ["/blog", 0.8],
    ["/self-assessment-checklist", 0.7],
    ["/deadline-checker", 0.7],
    ["/vat-threshold-checker", 0.7],
    ["/client-upload", 0.4],
    ["/about", 0.6],
    ["/privacy", 0.2],
    ["/terms", 0.2],
  ];
  const pages = paths.map(([p, priority]) => ({
    url: `${site.url}${p}`,
    changeFrequency: (p === "/blog" ? "weekly" : "monthly") as "weekly" | "monthly",
    priority,
  }));

  const [posts, tags, topics] = await Promise.all([allPublished(), getPublishedTags(), getTopics()]);
  const blogPages = posts
    .filter((p) => !p.externalUrl)
    .map((p) => ({ url: `${site.url}/blog/${p.slug}`, lastModified: p.updatedAt, changeFrequency: "monthly" as const, priority: 0.7 }));
  const topicPages = topics.map((t) => ({ url: `${site.url}/blog/topics/${t.slug}`, changeFrequency: "weekly" as const, priority: 0.5 }));
  const tagPages = tags.map((t) => ({ url: `${site.url}/blog/tags/${encodeURIComponent(t.tag)}`, changeFrequency: "weekly" as const, priority: 0.3 }));
  return [...pages, ...blogPages, ...topicPages, ...tagPages];
}
