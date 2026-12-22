import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbSchema, ids, pageMetadata } from "@/lib/seo";
import { notFound } from "next/navigation";
import { BlogArticle } from "@/components/blog/BlogArticle";
import { BlogTopBand } from "@/components/blog/BlogTopBand";
import { getApprovedComments } from "@/lib/server/comments";
import { allPublished, getPublishedPost } from "@/lib/server/public-posts";
import { site } from "@/lib/site";

// Server-rendered from the database. Published posts are prerendered at build
// time; new ones render on their first visit and are then cached until edited.

export async function generateStaticParams() {
  const slugs = (await allPublished()).filter((p) => !p.externalUrl).map((p) => ({ slug: p.slug }));
  // Cache Components needs at least one entry; this one 404s.
  return slugs.length ? slugs : [{ slug: "__none__" }];
}

async function load(slug: string) {
  const post = await getPublishedPost(slug);
  if (!post || post.externalUrl) notFound();
  return post;
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const p = await load((await params).slug);
  const description = p.metaDescription || p.excerpt;
  const base = pageMetadata({
    title: p.title,
    socialTitle: p.title,
    description,
    path: `/blog/${p.slug}`,
    image: p.coverImage || "/images/blog-hero-office.jpg",
    imageAlt: p.title,
    keywords: [...p.tags, ...(p.topicName ? [p.topicName] : [])],
    type: "article",
  });
  return {
    ...base,
    openGraph: {
      ...base.openGraph,
      type: "article",
      publishedTime: p.publishedAt || undefined,
      modifiedTime: p.updatedAt,
      authors: [site.legalName],
      section: p.topicName || undefined,
      tags: p.tags,
    },
  };
}

export default async function BlogPage({ params }: PageProps<"/blog/[slug]">) {
  const p = await load((await params).slug);

  // Keep reading: same topic first, then shared tags, then newest.
  const others = (await allPublished()).filter((o) => o.id !== p.id);
  const score = (o: (typeof others)[number]) =>
    (o.topic && o.topic === p.topic ? 2 : 0) + o.tags.filter((t) => p.tags.includes(t)).length;
  const related = [...others].sort((a, b) => score(b) - score(a)).slice(0, 2);

  const comments = await getApprovedComments(p.id);
  const commentCount = comments.reduce((n, t) => n + 1 + t.replies.length, 0);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: p.title,
    commentCount,
    description: p.metaDescription || p.excerpt,
    url: `${site.url}/blog/${p.slug}`,
    mainEntityOfPage: `${site.url}/blog/${p.slug}`,
    image: p.coverImage ? new URL(p.coverImage, site.url).href : undefined,
    inLanguage: "en-GB",
    articleSection: p.topicName || undefined,
    isPartOf: { "@id": ids.website },
    datePublished: p.publishedAt || undefined,
    dateModified: p.updatedAt,
    keywords: p.tags.join(", ") || undefined,
    author: { "@type": "Organization", "@id": ids.business, name: site.legalName, url: site.url },
    publisher: {
      "@type": "Organization",
      "@id": ids.business,
      name: site.name,
      url: site.url,
      logo: { "@type": "ImageObject", url: `${site.url}/images/logo-gold.png`, width: 1056, height: 309 },
    },
  };
  const crumbs = breadcrumbSchema([
    ["Blog", "/blog"],
    ...(p.topic && p.topicName ? [[p.topicName, `/blog/topics/${p.topic}`] as [string, string]] : []),
    [p.title, `/blog/${p.slug}`],
  ]);

  return (
    <>
      <JsonLd data={[jsonLd, crumbs]} />
      <BlogTopBand />
      <BlogArticle post={p} related={related} comments={comments} />
    </>
  );
}
