import { BannerSpace } from "@/components/BannerSpace";
import { Search } from "lucide-react";
import type { Metadata } from "next";
import { JsonLd } from "@/components/JsonLd";
import { breadcrumbSchema, ids, pageMetadata } from "@/lib/seo";
import { site } from "@/lib/site";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { NewsletterBand } from "@/components/blog/NewsletterBand";
import { FeaturedPostCard, PostGrid } from "@/components/blog/PostCard";
import { Select } from "@/components/blog/Select";
import { sortOptions, type SortKey } from "@/lib/blog/post-types";
import { allPublished, getPublishedTags, listPublishedPosts } from "@/lib/server/public-posts";
import { getTopics } from "@/lib/server/topics";
import { findTopic } from "@/lib/blog/topics";
import { BlogsBodySkeleton } from "@/components/blog/Skeleton";

export const metadata: Metadata = pageMetadata({
  title: "Blog",
  description:
    "Financial updates, tax deadlines and practical guides for small businesses in the UK and Ireland, from LedgerNest.",
  path: "/blog",
  image: "/images/blog-hero-office.jpg",
  imageAlt: "A woman working through financial documents at her computer in a bright office",
  keywords: ["small business tax blog", "UK tax deadlines", "VAT news", "bookkeeping tips", "Irish tax updates"],
});

export default function BlogsPage(props: PageProps<"/blog">) {
  return (
    <div className="text-[16px] md:text-[17px] leading-normal">
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "Blog",
            name: `${site.name} blog`,
            description: String(metadata.description),
            url: `${site.url}/blog`,
            inLanguage: "en-GB",
            publisher: { "@id": ids.business },
            isPartOf: { "@id": ids.website },
          },
          breadcrumbSchema([["Blog", "/blog"]]),
        ]}
      />
        <Suspense
          fallback={
            <>
              <Header />
              <BlogsBodySkeleton />
            </>
          }
        >
          <Results searchParams={props.searchParams} />
        </Suspense>
      <NewsletterBand />
    </div>
  );
}

function Header({ children, published, topicCount }: { children?: React.ReactNode; published?: number; topicCount?: number }) {
  return (
    <section className="on-dark relative isolate overflow-hidden bg-nest-950 px-5 pb-12 pt-32 text-ivory md:px-14 md:pb-20 md:pt-48">
      <BannerSpace />
      {/* The photo, shaded like the other pages' heroes: dark behind the text, clear on the right.
          Photo: "Young woman focused on computer and documents at office desk", from Unsplash
          (https://unsplash.com/photos/G90H3ylKC7E), free under the Unsplash License. */}
      <div className="absolute inset-0 -z-20 animate-hero-zoom">
        <Image
          src="/images/blog-hero-office.jpg"
          alt="A woman working through financial documents at her computer in a bright office"
          fill
          preload
          fetchPriority="high"
          sizes="100vw"
          className="object-cover"
        />
      </div>
      <div className="absolute inset-0 -z-10 bg-nest-950/70 md:hidden" />
      <div className="absolute inset-0 -z-10 hidden bg-gradient-to-r from-nest-950/95 from-0% via-nest-950/75 via-50% to-nest-950/10 to-90% md:block" />
      <div className="absolute inset-x-0 top-0 -z-10 h-40 bg-gradient-to-b from-nest-950/50 to-transparent" />

      <div className="mb-3 font-sans text-[13px] font-semibold uppercase tracking-[.14em] text-accent-light">
        The blog
      </div>
      <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-6">
        <div className="max-w-[760px]">
          <h1 className="m-0 font-display text-[36px] font-semibold leading-[1.05] tracking-[-.02em] md:text-[56px]">
            Financial updates
          </h1>
          <p className="mb-0 mt-5 text-[17px] leading-[1.6] md:text-[18px] text-ivory/65">
            Tax deadlines, rule changes and practical guides for small businesses in the UK and Ireland.
          </p>
          {published !== undefined ? (
            <dl className="mb-0 mt-8 flex flex-wrap gap-x-12 gap-y-5">
              {[
                { value: published, label: published === 1 ? "Article published" : "Articles published" },
                { value: topicCount ?? 0, label: topicCount === 1 ? "Topic" : "Topics" },
              ].map((s) => (
                <div key={s.label} className="flex flex-col-reverse">
                  <dt className="mt-1.5 font-sans text-[13px] text-ivory/60">{s.label}</dt>
                  <dd className="m-0 font-display text-[28px] font-semibold leading-none text-accent-light md:text-[34px]">{s.value}</dd>
                </div>
              ))}
            </dl>
          ) : null}
        </div>
        {children}
      </div>
    </section>
  );
}

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || "";

async function Results({ searchParams }: { searchParams: PageProps<"/blog">["searchParams"] }) {
  const sp = await searchParams;
  const filters = {
    q: one(sp.q),
    topic: one(sp.topic),
    tag: one(sp.tag),
    sort: (one(sp.sort) || "newest") as SortKey,
    page: Number(one(sp.page)) || 1,
    perPage: 16, // 4 rows of 4 cards
  };
  const [r, tags, all, topics] = await Promise.all([listPublishedPosts(filters), getPublishedTags(), allPublished(), getTopics()]);

  const href = (over: Record<string, string | number>) => {
    const u = new URLSearchParams();
    const all = { ...filters, ...over };
    if (all.q) u.set("q", all.q);
    if (all.topic) u.set("topic", all.topic);
    if (all.tag) u.set("tag", all.tag);
    if (all.sort && all.sort !== "newest") u.set("sort", all.sort);
    if (Number(all.page) > 1) u.set("page", String(all.page));
    const s = u.toString();
    return s ? `/blog?${s}` : "/blog";
  };

  const filtered = !!(filters.q || filters.topic || filters.tag);
  // The featured post leads the unfiltered first page as a large card, and isn't repeated in the grid below it.
  const featured = !filtered && filters.page === 1 ? (all.find((p) => p.featured && !p.externalUrl) ?? null) : null;
  const gridPosts = featured ? r.posts.filter((p) => p.id !== featured.id) : r.posts;
  const pill = (on: boolean) =>
    `inline-flex min-h-10 items-center whitespace-nowrap rounded-full border px-4 font-sans text-sm font-semibold transition-colors ${
      on ? "border-nest-900 bg-nest-900 text-ivory hover:no-underline" : "border-line bg-white text-ink hover:border-outline hover:no-underline"
    }`;

  return (
    <>
      <Header published={all.length} topicCount={topics.length}>
        <form method="get" action="/blog" role="search" className="flex w-full max-w-[460px] font-sans">
          {filters.topic ? <input type="hidden" name="topic" value={filters.topic} /> : null}
          {filters.tag ? <input type="hidden" name="tag" value={filters.tag} /> : null}
          {filters.sort !== "newest" ? <input type="hidden" name="sort" value={filters.sort} /> : null}
          <label htmlFor="q" className="sr-only">Search articles</label>
          <div className="relative flex-1">
            <Search aria-hidden="true" size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" />
            <input
              id="q"
              name="q"
              type="search"
              defaultValue={filters.q}
              placeholder="Search articles"
              className="min-h-14 w-full border border-line bg-white pl-11 pr-3 text-base text-ink placeholder:text-muted rounded-l-lg"
            />
          </div>
          <button type="submit" className="min-h-14 border-0 bg-accent px-6 text-[15px] font-semibold text-nest-950 hover:bg-accent-light rounded-r-lg">
            Search
          </button>
        </form>
      </Header>

      <section className="px-5 pb-16 pt-8 md:px-14">
        {/* Topic pills + sort */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
          <nav aria-label="Topics" className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
            <Link href={href({ topic: "", page: 1 })} aria-current={!filters.topic ? "page" : undefined} className={pill(!filters.topic)}>
              All topics
            </Link>
            {topics.map((t) => (
              <Link
                key={t.slug}
                href={href({ topic: t.slug, page: 1 })}
                aria-current={filters.topic === t.slug ? "page" : undefined}
                className={pill(filters.topic === t.slug)}
              >
                {t.name}
              </Link>
            ))}
          </nav>
          <form method="get" action="/blog" className="flex items-center gap-2 font-sans text-sm">
            {filters.q ? <input type="hidden" name="q" value={filters.q} /> : null}
            {filters.topic ? <input type="hidden" name="topic" value={filters.topic} /> : null}
            {filters.tag ? <input type="hidden" name="tag" value={filters.tag} /> : null}
            <label htmlFor="sort" className="font-semibold">Sort</label>
            <Select
              id="sort"
              name="sort"
              defaultValue={filters.sort}
              options={Object.entries(sortOptions).map(([value, label]) => ({ value, label }))}
              submitOnChange
              className="w-44"
            />
          </form>
        </div>

        {tags.length ? (
          <div className="mb-8 flex flex-wrap items-center gap-2 font-sans text-[13px]">
            <span className="mr-1 font-semibold uppercase tracking-[.1em] text-muted">Tags</span>
            {tags.slice(0, 24).map(({ tag, count }) => {
              const on = filters.tag === tag;
              return (
                <Link
                  key={tag}
                  href={href({ tag: on ? "" : tag, page: 1 })}
                  aria-current={on ? "true" : undefined}
                  className={`inline-flex min-h-8 items-center rounded-full px-3 hover:no-underline ${on ? "bg-nest-800 text-white" : "bg-cream text-ink hover:bg-line"}`}
                >
                  #{tag}
                  <span className={`ml-1.5 ${on ? "text-accent-light" : "text-muted"}`}>{count}</span>
                </Link>
              );
            })}
          </div>
        ) : null}

        <div className="mb-6 flex flex-wrap items-baseline justify-between gap-3 border-t border-line pt-4 font-sans text-[15px]">
          <p className="m-0 text-muted" aria-live="polite">
            <strong className="text-ink">{r.total}</strong> {r.total === 1 ? "article" : "articles"}
            {filters.q ? <> matching “{filters.q}”</> : null}
            {filters.topic && findTopic(topics, filters.topic) ? <> in {findTopic(topics, filters.topic)?.name}</> : null}
            {filters.tag ? <> tagged #{filters.tag}</> : null}
          </p>
          {filtered ? <Link href="/blog" className="font-semibold">Clear filters ×</Link> : null}
        </div>

        {r.posts.length === 0 ? (
          <div className="border border-dashed border-line bg-white px-6 py-16 text-center rounded-xl">
            <p className="m-0 font-display text-3xl font-semibold">Nothing here yet.</p>
            <p className="mb-6 mt-2 text-muted">Try another search or topic.</p>
            <Link href="/blog" className="inline-flex min-h-12 items-center bg-nest-900 px-6 font-sans text-[15px] font-semibold text-ivory transition-colors hover:bg-nest-800 hover:no-underline rounded-lg">
              See all articles
            </Link>
          </div>
        ) : (
          <>
            {featured ? (
              <div className="mb-6">
                <FeaturedPostCard post={featured} label="Featured" />
              </div>
            ) : null}
            {gridPosts.length ? <PostGrid posts={gridPosts} /> : null}
          </>
        )}

        {r.pages > 1 ? (
          <nav aria-label="Pages" className="mt-12 flex items-center justify-center gap-2 font-sans text-[15px]">
            {r.page > 1 ? (
              <Link href={href({ page: r.page - 1 })} className="inline-flex min-h-11 items-center border border-line px-4 font-semibold text-ink hover:no-underline rounded-lg">
                ← Newer
              </Link>
            ) : null}
            <span className="px-3 text-muted">Page {r.page} of {r.pages}</span>
            {r.page < r.pages ? (
              <Link href={href({ page: r.page + 1 })} className="inline-flex min-h-11 items-center border border-line px-4 font-semibold text-ink hover:no-underline rounded-lg">
                Older →
              </Link>
            ) : null}
          </nav>
        ) : null}
      </section>
    </>
  );
}
