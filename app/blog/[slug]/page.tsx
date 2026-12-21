import type { Metadata } from "next";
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
  return {
    title: p.title,
    description,
    keywords: p.tags,
    alternates: { canonical: `/blog/${p.slug}` },
    openGraph: {
      type: "article",
      title: p.title,
      description,
      url: `/blog/${p.slug}`,
      publishedTime: p.publishedAt || undefined,
      modifiedTime: p.updatedAt,
      authors: [site.legalName],
      tags: p.tags,
      images: p.coverImage ? [{ url: p.coverImage }] : undefined,
    },
    twitter: { card: "summary_large_image", title: p.title, description },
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
    image: p.coverImage || undefined,
    datePublished: p.publishedAt || undefined,
    dateModified: p.updatedAt,
    keywords: p.tags.join(", ") || undefined,
    author: { "@type": "Organization", name: site.legalName, url: site.url },
    publisher: {
      "@type": "Organization",
      name: site.name,
      url: site.url,
      logo: { "@type": "ImageObject", url: `${site.url}/images/logo-gold.png`, width: 1056, height: 309 },
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <BlogTopBand />
      <BlogArticle post={p} related={related} comments={comments} />
    </>
  );
}
