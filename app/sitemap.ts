import type { MetadataRoute } from "next";
import { site } from "@/lib/site";
import { services } from "@/lib/services";
import { allPublished, getPublishedTags } from "@/lib/server/public-posts";
import { getTopics } from "@/lib/server/topics";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const paths = ["", "/services", "/pricing", "/blog", "/about", "/contact", "/privacy", "/terms", ...services.map((s) => `/services/${s.slug}`)];
  const pages = paths.map((p) => ({ url: `${site.url}${p}`, changeFrequency: "monthly" as const, priority: p === "" ? 1 : 0.7 }));

  const [posts, tags, topics] = await Promise.all([allPublished(), getPublishedTags(), getTopics()]);
  const blogPages = posts
    .filter((p) => !p.externalUrl)
    .map((p) => ({ url: `${site.url}/blog/${p.slug}`, lastModified: p.updatedAt }));
  const topicPages = topics.map((t) => ({ url: `${site.url}/blog/topics/${t.slug}` }));
  const tagPages = tags.map((t) => ({ url: `${site.url}/blog/tags/${t.tag}` }));
  return [...pages, ...blogPages, ...topicPages, ...tagPages];
}
