import { Clock, ExternalLink } from "lucide-react";
import Link from "next/link";
import { formatDate, postHref, type PostSummary } from "@/lib/blog/post-types";

// Blog cards. The whole card is one link (the title's link is stretched over
// it), so there are no nested links and one tab stop per card.

/** Colours for the drawn cover used when a post has no cover image. */
// Built from the site theme's colours, so covers follow the theme picker.
const TOPIC_ART: Record<string, { bg: string; fg: string; stripe: string }> = {
  "tax-updates": { bg: "var(--color-nest-900)", fg: "var(--color-ivory)", stripe: "var(--color-accent)" },
  vat: { bg: "var(--color-nest-950)", fg: "var(--color-accent-light)", stripe: "var(--color-nest-600)" },
  bookkeeping: { bg: "var(--color-cream)", fg: "var(--color-nest-900)", stripe: "var(--color-nest-800)" },
  "small-business-finance": { bg: "var(--color-nest-700)", fg: "var(--color-ivory)", stripe: "var(--color-accent-light)" },
  "uk-and-ireland": { bg: "var(--color-sand)", fg: "var(--color-nest-950)", stripe: "var(--color-nest-900)" },
};
const DEFAULT_ART = { bg: "var(--color-cream)", fg: "var(--color-nest-900)", stripe: "var(--color-nest-800)" };

function Cover({ post, large = false }: { post: PostSummary; large?: boolean }) {
  if (post.coverImage) {
    return (
      // Covers can come from any https host, so a plain img is used.
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={post.coverImage}
        alt=""
        loading={large ? "eager" : "lazy"}
        decoding="async"
        className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04] motion-reduce:transition-none"
      />
    );
  }
  const art = (post.topic && TOPIC_ART[post.topic]) || DEFAULT_ART;
  return (
    <div
      aria-hidden="true"
      className={`relative flex h-full w-full flex-col justify-between overflow-hidden ${large ? "p-6" : "p-4"}`}
      style={{ background: art.bg, color: art.fg }}
    >
      <div
        className="h-2 w-24"
        style={{ background: `repeating-linear-gradient(135deg, ${art.stripe} 0 5px, transparent 5px 10px)` }}
      />
      <span
        className={`pointer-events-none absolute -bottom-[0.18em] right-3 font-display font-semibold leading-none opacity-90 transition-transform duration-500 ease-out group-hover:-translate-y-1 motion-reduce:transition-none ${
          large ? "text-[260px]" : "text-[96px]"
        }`}
      >
        {post.title.replace(/^(the|a|an|if)\s+/i, "").charAt(0).toUpperCase()}
      </span>
    </div>
  );
}

function Meta({ post }: { post: PostSummary }) {
  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-sans text-[13px] text-muted">
      {post.publishedAt ? <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time> : null}
      {post.publishedAt ? <span aria-hidden="true">·</span> : null}
      <span>{post.externalUrl ? "Published elsewhere" : `${post.readingMinutes} min read`}</span>
    </div>
  );
}

function TitleLink({ post, className }: { post: PostSummary; className: string }) {
  const inner = (
    <>
      {post.title}
      {post.externalUrl ? <span className="sr-only"> (opens on another site)</span> : null}
    </>
  );
  // after: stretches the link over the whole card.
  const cls = `${className} text-ink after:absolute after:inset-0 after:content-[''] hover:no-underline group-hover:underline decoration-nest-800 decoration-2 underline-offset-4`;
  return post.externalUrl ? (
    <a href={postHref(post)} target="_blank" rel="noopener" className={cls}>
      {inner}
    </a>
  ) : (
    <Link href={postHref(post)} className={cls}>
      {inner}
    </Link>
  );
}

function Tags({ tags }: { tags: string[] }) {
  if (!tags.length) return null;
  return (
    <ul className="m-0 flex list-none flex-wrap gap-1.5 p-0 font-sans text-xs text-muted" aria-label="Tags">
      {tags.slice(0, 3).map((t) => (
        <li key={t} className="rounded-full border border-line px-2 py-0.5">
          #{t}
        </li>
      ))}
    </ul>
  );
}

/** Compact, minimal card: small picture, topic, title, two-line summary, date and reading time. */
export function PostCard({ post, featuredBadge = false }: { post: PostSummary; featuredBadge?: boolean }) {
  return (
    <article className="group relative flex h-full flex-col overflow-hidden border border-line bg-white transition-colors duration-200 hover:border-outline rounded-xl">
      <div className="aspect-[16/9] overflow-hidden">
        <Cover post={post} />
      </div>
      <div className="flex flex-1 flex-col p-4">
        <div className="mb-1.5 flex items-center gap-2 font-sans text-[11px] font-semibold uppercase tracking-[.08em] text-nest-800">
          {featuredBadge ? <span className="rounded-full bg-nest-800 px-2 py-0.5 text-[10px] text-white">Featured</span> : null}
          {post.topicName ?? "Blog"}
        </div>
        <h3 className="m-0 line-clamp-2 font-display text-[16px] font-semibold leading-[1.3]">
          <TitleLink post={post} className="" />
        </h3>
        {post.excerpt ? (
          <p className="mb-0 mt-1.5 line-clamp-2 font-sans text-[13px] leading-[1.5] text-muted">{post.excerpt}</p>
        ) : null}
        <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 pt-3 font-sans text-[12px] text-muted">
          {post.publishedAt ? <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time> : null}
          <span className="inline-flex items-center gap-1">
            {post.externalUrl ? <ExternalLink size={12} aria-hidden="true" /> : <Clock size={12} aria-hidden="true" />}
            {post.externalUrl ? "External" : `${post.readingMinutes} min`}
          </span>
        </div>
      </div>
    </article>
  );
}

/** Wide card for the featured post: large cover beside the text. */
export function FeaturedPostCard({ post, label = "Latest" }: { post: PostSummary; label?: string }) {
  return (
    <article className="group relative grid overflow-hidden border border-line bg-white md:grid-cols-[1.25fr_1fr] rounded-xl">
      <div className="aspect-[16/10] overflow-hidden border-b border-line md:aspect-auto md:min-h-[420px] md:border-b-0 md:border-r">
        <Cover post={post} large />
      </div>
      <div className="flex flex-col p-7 md:p-10">
        <div className="mb-5 flex flex-wrap items-center gap-3">
          <span className="rounded-full bg-nest-800 px-3 py-1 font-sans text-xs font-semibold uppercase tracking-[.12em] text-white">
            {label}
          </span>
          <span className="font-sans text-xs font-semibold uppercase tracking-[.12em] text-nest-800">
            {post.topicName ?? "Blog"}
          </span>
        </div>
        <h2 className="m-0 font-display text-[24px] font-semibold leading-[1.12] tracking-[-.01em] md:text-[32px]">
          <TitleLink post={post} className="" />
        </h2>
        {post.excerpt ? <p className="mb-0 mt-4 text-[16px] leading-[1.6] md:text-[17px] text-muted">{post.excerpt}</p> : null}
        <div className="mt-auto flex flex-wrap items-end justify-between gap-4 pt-8">
          <div className="flex flex-col gap-3">
            <Tags tags={post.tags} />
            <Meta post={post} />
          </div>
          <span
            aria-hidden="true"
            className="inline-flex min-h-12 items-center gap-2 bg-nest-900 px-5 font-sans text-[15px] font-semibold text-ivory transition-colors duration-200 group-hover:bg-nest-800 rounded-lg"
          >
            {post.externalUrl ? "Read on the original site ↗" : "Read the blog →"}
          </span>
        </div>
      </div>
    </article>
  );
}

/** Responsive grid: 1 column on phones, 2 on tablets, 3 on wide screens. */
export function PostGrid({ posts }: { posts: PostSummary[] }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {posts.map((p) => (
        <PostCard key={p.id} post={p} />
      ))}
    </div>
  );
}
