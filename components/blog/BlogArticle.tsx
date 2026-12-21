import Link from "next/link";
import { NewsletterBand } from "@/components/blog/NewsletterBand";
import { Comments } from "@/components/blog/comments/Comments";
import type { CommentThread } from "@/lib/blog/comment-types";
import { DepthNav } from "@/components/blog/essay/DepthNav";
import { ReadingProgress } from "@/components/blog/essay/ReadingProgress";
import { ShareBar } from "@/components/blog/essay/ShareBar";
import { SubscribePopup } from "@/components/blog/essay/SubscribePopup";
import { PollResults, StancePoll } from "@/components/blog/essay/StancePoll";
import { formatDate, postHref, type Post, type PostSummary } from "@/lib/blog/post-types";
import { site } from "@/lib/site";

const label = "font-sans text-xs font-semibold uppercase tracking-[.1em]";

function citations(p: Post, url: string) {
  const year = p.publishedAt ? p.publishedAt.slice(0, 4) : "n.d.";
  const apa = `${site.author}. (${year}). ${p.title}. ${site.legalName}. ${url}`;
  const key = `ledgernest${year === "n.d." ? "" : year}${p.slug.replace(/-/g, "").slice(0, 16)}`;
  const bibtex = `@online{${key},
  author = {{${site.author}}},
  title  = {${p.title}},
  year   = {${year}},
  url    = {${url}},
  organization = {${site.legalName}}
}`;
  return { apa, bibtex };
}

/** The full blog page, server-rendered. Used by /blog/[slug] and the admin preview. */
export function BlogArticle({
  post: p,
  related,
  comments = null,
}: {
  post: Post;
  related: PostSummary[];
  /** Approved comment threads; null hides the comments section (e.g. admin preview). */
  comments?: CommentThread[] | null;
}) {
  const topic = p.topic && p.topicName ? { slug: p.topic, name: p.topicName } : null;
  const url = `${site.url}/blog/${p.slug}`;
  const { apa, bibtex } = citations(p, url);
  const hasSpark = !!p.spark && !!(p.spark.claim || p.spark.figure || p.spark.takeaway);
  const hasSources = p.sources.length > 0;
  const showUpdated = !!p.changeNote && p.updatedAt && p.publishedAt && p.updatedAt > p.publishedAt;

  return (
    <>
      <ReadingProgress />

      <main className="text-[17px] leading-[1.75] md:text-[18px]">
        <article className="mx-auto box-border max-w-[760px] px-6 pb-6 pt-14">
          {topic ? (
            <Link href={`/blog/topics/${topic.slug}`} className={`${label} text-[13px] tracking-[.12em] text-nest-800`}>
              {topic.name}
            </Link>
          ) : null}
          <h1 className="mb-[18px] mt-3.5 font-display text-[30px] font-semibold leading-[1.12] tracking-[-.01em] md:text-[44px]">
            {p.title}
          </h1>
          {p.excerpt ? <p className="mb-5 mt-0 text-[18px] leading-[1.55] text-muted md:text-[20px]">{p.excerpt}</p> : null}
          <div className="mb-6 font-sans text-sm leading-normal text-muted">
            {site.author}
            {p.publishedAt ? (
              <>
                {" · "}
                <time dateTime={p.publishedAt}>{formatDate(p.publishedAt)}</time>
              </>
            ) : null}
            {" · "}
            {p.readingMinutes} min read
            {showUpdated ? (
              <>
                {" · "}Updated <time dateTime={p.updatedAt}>{formatDate(p.updatedAt)}</time>
              </>
            ) : null}
          </div>

          <ShareBar url={url} title={p.title} apa={apa} bibtex={bibtex} />

          {p.coverImage ? (
            // Cover images can come from any https host, so a plain img is used.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={p.coverImage}
              alt=""
              fetchPriority="high"
              className="mb-8 aspect-[16/9] w-full rounded-xl border border-line object-cover"
            />
          ) : null}

          <DepthNav show={["spark", "blog", ...(hasSources ? ["evidence"] : [])].filter((s) => s !== "spark" || hasSpark)} />

          {hasSpark ? (
            <section id="spark" className="mb-7 scroll-mt-28 border border-line bg-cream px-7 py-6 rounded-xl">
              <div className={`${label} mb-2 text-[13px] text-muted`}>Spark</div>
              {p.spark!.claim ? <p className="m-0 text-xl leading-[1.55]">{p.spark!.claim}</p> : null}
              {p.spark!.figure || p.spark!.takeaway ? (
                <div className="mt-5 flex flex-wrap gap-x-8 gap-y-4 border-t border-line pt-4 text-lg leading-normal">
                  {p.spark!.figure ? (
                    <div className="flex-[1_1_240px]">
                      <div className={`${label} mb-1 text-muted`}>Number</div>
                      <strong className="font-display text-2xl">{p.spark!.figure}</strong> {p.spark!.measures}
                    </div>
                  ) : null}
                  {p.spark!.takeaway ? (
                    <div className="flex-[1_1_240px]">
                      <div className={`${label} mb-1 text-muted`}>Takeaway</div>
                      {p.spark!.takeaway}
                    </div>
                  ) : null}
                </div>
              ) : null}
            </section>
          ) : null}

          {p.poll ? <StancePoll slug={p.slug} question={p.poll.question} options={p.poll.options} /> : null}

          <div id="blog" className="blog-content scroll-mt-28" dangerouslySetInnerHTML={{ __html: p.contentHtml }} />
          <SubscribePopup />

          {p.poll ? <PollResults slug={p.slug} options={p.poll.options} /> : null}

          {p.tags.length ? (
            <ul aria-label="Tags" className="m-0 mt-10 flex list-none flex-wrap gap-2 p-0 font-sans text-sm">
              {p.tags.map((t) => (
                <li key={t}>
                  <Link href={`/blog/tags/${t}`} className="inline-flex min-h-9 items-center border border-line bg-cream px-3 text-ink rounded-lg">
                    #{t}
                  </Link>
                </li>
              ))}
            </ul>
          ) : null}
        </article>

        {hasSources ? (
          <section id="evidence" className="mx-auto box-border max-w-[760px] scroll-mt-28 px-6 py-6">
            <h2 className="mb-4 mt-0 font-display text-[24px] md:text-[26px] font-semibold leading-[1.15]">Sources</h2>
            <table className="w-full border-collapse border-t border-line text-[17px] leading-normal">
              <thead className="sr-only">
                <tr>
                  <th>Claim</th>
                  <th>Source</th>
                  <th>Date checked</th>
                </tr>
              </thead>
              <tbody>
                {p.sources.map((s, i) => (
                  <tr key={i} className="flex flex-wrap gap-x-6 gap-y-1 border-b border-line py-4">
                    <td className="flex-[1_1_280px]">{s.claim}</td>
                    <td className="flex-[1_1_280px] text-muted">
                      {s.url ? (
                        <a href={s.url} target="_blank" rel="noopener noreferrer">
                          {s.source || s.url}
                        </a>
                      ) : (
                        s.source
                      )}
                    </td>
                    <td className="flex-none font-sans text-[13px] font-semibold text-nest-900">{s.checked}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {showUpdated ? (
              <p className="mt-4 font-sans text-sm text-muted">
                Updated {formatDate(p.updatedAt)}: {p.changeNote}
              </p>
            ) : null}
          </section>
        ) : showUpdated ? (
          <p className="mx-auto max-w-[760px] px-6 font-sans text-sm text-muted">
            Updated {formatDate(p.updatedAt)}: {p.changeNote}
          </p>
        ) : null}

        {comments ? <Comments postId={p.id} threads={comments} open={p.commentsOpen} /> : null}

        <section className="mx-auto box-border max-w-[760px] px-6 pb-6 pt-10">
          <div className="border border-line p-7 rounded-xl">
            <h2 className="mb-2 mt-0 font-display text-[24px] font-semibold leading-[1.15]">Questions about this?</h2>
            <p className="mb-5 mt-0 font-sans text-[15px] text-muted">
              Every business is different. Talk it through with us before you act on it.
            </p>
            <div className="flex flex-wrap gap-2.5 font-sans text-sm font-semibold">
              <Link href="/contact#book" className="inline-flex min-h-11 items-center bg-nest-900 px-5 text-ivory transition-colors hover:bg-nest-800 hover:no-underline rounded-lg">
                Book a session
              </Link>
              <a
                href={`mailto:${site.contact.email}?subject=${encodeURIComponent(`Re: ${p.title}`)}`}
                className="inline-flex min-h-11 items-center border border-line px-5 text-ink hover:no-underline rounded-lg"
              >
                Email us
              </a>
            </div>
          </div>
        </section>

        {related.length ? (
          <section className="mx-auto box-border max-w-[760px] px-6 pb-6 pt-10">
            <h2 className="mb-4 mt-0 font-display text-[24px] font-semibold leading-[1.15]">Keep reading</h2>
            <div className="flex flex-wrap gap-4">
              {related.map((r) => (
                <Link
                  key={r.id}
                  href={postHref(r)}
                  className="box-border flex-[1_1_300px] border border-line bg-cream p-[22px] text-ink hover:no-underline [&:hover_.t]:underline rounded-xl"
                >
                  <div className={`${label} mb-2 text-nest-800`}>{r.topicName ?? "Blog"}</div>
                  <div className="t font-display text-[18px] font-semibold leading-[1.25]">{r.title}</div>
                </Link>
              ))}
            </div>
          </section>
        ) : null}

        <div className="mt-12">
          <NewsletterBand narrow />
        </div>

        <div className="mx-auto box-border max-w-[760px] px-6 pb-12 pt-9 text-[17px] leading-[1.55] text-muted">
          <strong className="text-ink">{site.legalName}.</strong> Bookkeeping, VAT and tax advisory for small businesses
          across the UK &amp; Ireland. This article is general information, not advice for your circumstances.
        </div>
      </main>
    </>
  );
}
