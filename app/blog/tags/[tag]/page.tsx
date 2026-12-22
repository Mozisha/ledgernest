import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbSchema, pageMetadata, webPageSchema } from "@/lib/seo";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PostGrid } from "@/components/blog/PostCard";
import { NewsletterBand } from "@/components/blog/NewsletterBand";
import { BlogTopBand } from "@/components/blog/BlogTopBand";
import { normalizeTag } from "@/lib/blog/post-types";
import { getPublishedTags, listPublishedPosts } from "@/lib/server/public-posts";

export async function generateStaticParams() {
  const tags = await getPublishedTags();
  return tags.length ? tags.map((t) => ({ tag: t.tag })) : [{ tag: "__none__" }];
}

async function load(raw: string) {
  const tag = normalizeTag(decodeURIComponent(raw));
  const r = await listPublishedPosts({ tag, perPage: 100 });
  if (!tag || !r.total) notFound();
  return { tag, ...r };
}

export async function generateMetadata({ params }: PageProps<"/blog/tags/[tag]">): Promise<Metadata> {
  const { tag } = await load((await params).tag);
  return pageMetadata({
    title: `${tag} articles`,
    description: `Articles about ${tag.toLowerCase()} for small businesses in the UK and Ireland, from LedgerNest.`,
    path: `/blog/tags/${encodeURIComponent(tag)}`,
    image: "/images/blog-hero-office.jpg",
    keywords: [tag],
  });
}

export default async function TagPage({ params }: PageProps<"/blog/tags/[tag]">) {
  const { tag, posts, total } = await load((await params).tag);
  return (
    <div className="text-[16px] md:text-[17px] leading-normal">
      <JsonLd
        data={[
          webPageSchema("CollectionPage", {
            name: `${tag} articles`,
            description: `Articles tagged ${tag}, from LedgerNest.`,
            path: `/blog/tags/${encodeURIComponent(tag)}`,
          }),
          breadcrumbSchema([
            ["Blog", "/blog"],
            [tag, `/blog/tags/${encodeURIComponent(tag)}`],
          ]),
        ]}
      />
      <BlogTopBand />
        <section className="px-5 pb-14 pt-12 md:px-14 md:pt-20">
          <Link href="/blog" className="mb-3 inline-block font-sans text-[13px] font-semibold uppercase tracking-[.12em] text-nest-800">
            Tag
          </Link>
          <h1 className="mb-3 mt-0 font-display text-[32px] font-semibold leading-none tracking-[-.02em] md:text-[48px]">
            #{tag}
          </h1>
          <p className="mb-8 mt-0 font-sans text-[15px] text-muted">
            {total} {total === 1 ? "article" : "articles"}
          </p>
          <PostGrid posts={posts} />
        </section>
      <NewsletterBand />
    </div>
  );
}
