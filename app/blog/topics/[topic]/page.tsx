import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbSchema, pageMetadata, webPageSchema } from "@/lib/seo";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PostGrid } from "@/components/blog/PostCard";
import { NewsletterBand } from "@/components/blog/NewsletterBand";
import { BlogTopBand } from "@/components/blog/BlogTopBand";
import { listPublishedPosts } from "@/lib/server/public-posts";
import { getTopics } from "@/lib/server/topics";
import { findTopic } from "@/lib/blog/topics";

export async function generateStaticParams() {
  return (await getTopics()).map((t) => ({ topic: t.slug }));
}

async function load(slug: string) {
  const t = findTopic(await getTopics(), slug);
  if (!t) notFound();
  return t;
}

export async function generateMetadata({ params }: PageProps<"/blog/topics/[topic]">): Promise<Metadata> {
  const t = await load((await params).topic);
  return pageMetadata({
    title: `${t.name} articles`,
    description: `Articles and guides on ${t.name.toLowerCase()} for small businesses in the UK and Ireland, from LedgerNest.`,
    path: `/blog/topics/${t.slug}`,
    image: "/images/blog-hero-office.jpg",
    keywords: [t.name, `${t.name} guides`, `${t.name} small business`],
  });
}

export default async function TopicPage({ params }: PageProps<"/blog/topics/[topic]">) {
  const t = await load((await params).topic);
  const { posts, total } = await listPublishedPosts({ topic: t.slug, perPage: 100 });

  return (
    <div className="text-[16px] md:text-[17px] leading-normal">
      <JsonLd
        data={[
          webPageSchema("CollectionPage", {
            name: `${t.name} articles`,
            description: `Articles on ${t.name.toLowerCase()} for small businesses, from LedgerNest.`,
            path: `/blog/topics/${t.slug}`,
          }),
          breadcrumbSchema([
            ["Blog", "/blog"],
            [t.name, `/blog/topics/${t.slug}`],
          ]),
        ]}
      />
      <BlogTopBand />
        <section className="px-5 pb-14 pt-12 md:px-14 md:pt-20">
          <Link href="/blog" className="mb-3 inline-block font-sans text-[13px] font-semibold uppercase tracking-[.12em] text-nest-800">
            Topic
          </Link>
          <h1 className="mb-3 mt-0 font-display text-[32px] font-semibold leading-none tracking-[-.02em] md:text-[48px]">
            {t.name}
          </h1>
          <p className="mb-8 mt-0 font-sans text-[15px] text-muted">
            {total} {total === 1 ? "article" : "articles"}
          </p>
          {posts.length ? <PostGrid posts={posts} /> : <p className="border-t border-line pt-7 text-lg text-muted">Coming soon.</p>}
        </section>
      <NewsletterBand />
    </div>
  );
}
