import "server-only";
import {
  normalizeTag,
  slugify,
  sortOptions,
  type Poll,
  type Post,
  type PostFilters,
  type PostInput,
  type PostStatus,
  type PostSummary,
  type SortKey,
  type Source,
  type Spark,
} from "@/lib/blog/post-types";
import { sql } from "./db";
import { topicExists } from "./topics";
import { htmlToText, readingMinutes, sanitizePostHtml } from "./sanitize";

/* ------------------------------------------------------------------ rows */

type Row = Record<string, unknown>;

const iso = (v: unknown) => (v ? new Date(v as string).toISOString() : null);

function toSummary(r: Row): PostSummary {
  return {
    id: Number(r.id),
    slug: String(r.slug),
    title: String(r.title),
    excerpt: String(r.excerpt ?? ""),
    coverImage: (r.cover_image as string) || null,
    topic: (r.topic as string) || null,
    topicName: (r.topic_name as string) || null,
    tags: (r.tags as string[]) ?? [],
    status: r.status as PostStatus,
    featured: !!r.featured,
    externalUrl: (r.external_url as string) || null,
    readingMinutes: Number(r.reading_minutes ?? 1),
    publishedAt: iso(r.published_at),
    createdAt: iso(r.created_at)!,
    updatedAt: iso(r.updated_at)!,
    createdBy: (r.created_by as string) || null,
    updatedBy: (r.updated_by as string) || null,
  };
}

function toPost(r: Row): Post {
  return {
    ...toSummary(r),
    contentHtml: String(r.content_html ?? ""),
    metaDescription: String(r.meta_description ?? ""),
    spark: (r.spark as Spark) ?? null,
    poll: (r.poll as Poll) ?? null,
    sources: (r.sources as Source[]) ?? [],
    changeNote: (r.change_note as string) || null,
    commentsOpen: r.comments_open !== false,
  };
}

/** The post's topic name, looked up from the topics table. */
const TOPIC_NAME = "(SELECT t.name FROM topics t WHERE t.slug = posts.topic) AS topic_name";

const topicGone = () =>
  ({ ok: false as const, errors: { topic: "That topic no longer exists. Pick another one." } as FieldErrors });

const SUMMARY_COLS = `id, slug, title, excerpt, cover_image, topic, tags, status, featured,
  external_url, reading_minutes, published_at, created_at, updated_at, created_by, updated_by, ${TOPIC_NAME}`;

/* ------------------------------------------------------------ validation */

export type FieldErrors = Partial<Record<keyof PostInput | "form", string>>;

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const url = (v: unknown) => {
  const s = str(v, 2000);
  if (!s) return null;
  if (s.startsWith("/")) return s;
  try {
    const u = new URL(s);
    return u.protocol === "https:" || u.protocol === "http:" ? u.toString() : undefined;
  } catch {
    return undefined;
  }
};

/** Checks and cleans editor input. Returns the clean values or field errors. */
export function validatePostInput(raw: unknown):
  | { ok: true; value: Required<Omit<PostInput, "slug">> & { slug: string } }
  | { ok: false; errors: FieldErrors } {
  const d = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const errors: FieldErrors = {};

  const title = str(d.title, 200);
  if (!title) errors.title = "Add a title.";

  const slug = slugify(str(d.slug, 120) || title);
  if (!slug && title) errors.slug = "The web address needs letters or numbers.";

  const status: PostStatus = d.status === "published" ? "published" : "draft";

  const topic = str(d.topic, 80) || null;
  if (topic && !/^[a-z0-9-]+$/.test(topic)) errors.topic = "Pick one of the listed topics.";

  const tags = Array.from(
    new Set((Array.isArray(d.tags) ? d.tags : []).map((t) => normalizeTag(String(t))).filter(Boolean)),
  ).slice(0, 12);

  const coverImage = url(d.coverImage);
  if (coverImage === undefined) errors.coverImage = "The cover image must be a web address (https://…).";

  const externalUrl = url(d.externalUrl);
  if (externalUrl === undefined) errors.externalUrl = "Enter a full web address (https://…).";

  const contentHtml = sanitizePostHtml(typeof d.contentHtml === "string" ? d.contentHtml : "");
  if (status === "published" && !externalUrl && !htmlToText(contentHtml)) {
    errors.contentHtml = "Write something before publishing.";
  }

  let spark: Spark | null = null;
  if (d.spark && typeof d.spark === "object") {
    const s = d.spark as Record<string, unknown>;
    spark = {
      claim: str(s.claim, 400),
      figure: str(s.figure, 40),
      measures: str(s.measures, 200),
      takeaway: str(s.takeaway, 300),
    };
    if (!spark.claim && !spark.figure && !spark.takeaway) spark = null;
  }

  let poll: Poll | null = null;
  if (d.poll && typeof d.poll === "object") {
    const p = d.poll as Record<string, unknown>;
    const question = str(p.question, 200);
    const options = (Array.isArray(p.options) ? p.options : []).map((o) => str(o, 60)).filter(Boolean).slice(0, 4);
    if (question) {
      if (options.length < 2) errors.poll = "A poll needs at least two answers.";
      poll = { question, options };
    }
  }

  const sources: Source[] = (Array.isArray(d.sources) ? d.sources : [])
    .map((s) => {
      const o = (s && typeof s === "object" ? s : {}) as Record<string, unknown>;
      return {
        claim: str(o.claim, 300),
        source: str(o.source, 300),
        url: url(o.url) || "",
        checked: str(o.checked, 40),
      };
    })
    .filter((s) => s.claim || s.source)
    .slice(0, 40);

  let publishedAt: string | null = null;
  if (d.publishedAt) {
    const t = new Date(String(d.publishedAt));
    if (isNaN(t.getTime())) errors.publishedAt = "That date isn't valid.";
    else publishedAt = t.toISOString();
  }

  if (Object.keys(errors).length) return { ok: false, errors };

  const excerpt = str(d.excerpt, 400);
  return {
    ok: true,
    value: {
      title,
      slug,
      excerpt,
      contentHtml,
      coverImage: coverImage ?? null,
      topic,
      tags,
      status,
      featured: !!d.featured,
      commentsOpen: d.commentsOpen !== false,
      externalUrl: externalUrl ?? null,
      metaDescription: str(d.metaDescription, 160) || excerpt.slice(0, 160) || htmlToText(contentHtml).slice(0, 155),
      spark,
      poll,
      sources,
      changeNote: str(d.changeNote, 300) || null,
      publishedAt,
    },
  };
}

/* ----------------------------------------------------------------- reads */

const ORDER: Record<SortKey, string> = {
  newest: "COALESCE(published_at, created_at) DESC, id DESC",
  oldest: "COALESCE(published_at, created_at) ASC, id ASC",
  updated: "updated_at DESC, id DESC",
  title: "LOWER(title) ASC, id ASC",
};

export function cleanFilters(f: PostFilters): Required<PostFilters> {
  return {
    status: f.status === "draft" || f.status === "published" || f.status === "all" ? f.status : "published",
    q: (f.q || "").trim().slice(0, 100),
    topic: f.topic && /^[a-z0-9-]{1,80}$/.test(f.topic) ? f.topic : "",
    tag: f.tag ? normalizeTag(f.tag) : "",
    sort: f.sort && f.sort in sortOptions ? f.sort : "newest",
    page: Math.max(1, Math.floor(Number(f.page) || 1)),
    perPage: Math.min(100, Math.max(1, Math.floor(Number(f.perPage) || 20))),
  };
}

/** Filtered, sorted, paged list of posts (without their body). */
export async function queryPosts(filters: PostFilters) {
  const f = cleanFilters(filters);
  const params: unknown[] = [];
  const p = (v: unknown) => {
    params.push(v);
    return `$${params.length}`;
  };
  const where: string[] = [];
  if (f.status !== "all") where.push(`status = ${p(f.status)}`);
  if (f.q) {
    const like = p(`%${f.q.replace(/[\\%_]/g, "\\$&")}%`);
    where.push(`(title ILIKE ${like} OR excerpt ILIKE ${like} OR ${p(normalizeTag(f.q))} = ANY(tags))`);
  }
  if (f.topic) where.push(`topic = ${p(f.topic)}`);
  if (f.tag) where.push(`${p(f.tag)} = ANY(tags)`);

  const text = `SELECT ${SUMMARY_COLS}, COUNT(*) OVER()::int AS total_count FROM posts
    ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
    ORDER BY ${ORDER[f.sort]}
    LIMIT ${p(f.perPage)} OFFSET ${p((f.page - 1) * f.perPage)}`;

  const rows = (await sql().query(text, params)) as Row[];
  const total = rows.length ? Number(rows[0].total_count) : 0;
  return {
    posts: rows.map(toSummary),
    total,
    page: f.page,
    perPage: f.perPage,
    pages: Math.max(1, Math.ceil(total / f.perPage)),
    filters: f,
  };
}

export async function getPostById(id: number) {
  const rows = (await sql().query(`SELECT *, ${TOPIC_NAME} FROM posts WHERE id = $1`, [id])) as Row[];
  return rows[0] ? toPost(rows[0]) : null;
}

export async function getPostBySlug(slug: string, publishedOnly = true) {
  const rows = (await sql().query(
    `SELECT *, ${TOPIC_NAME} FROM posts WHERE slug = $1${publishedOnly ? " AND status = 'published'" : ""}`,
    [slug],
  )) as Row[];
  return rows[0] ? toPost(rows[0]) : null;
}

/** Every tag on published posts, with how many posts use it. */
export async function tagCounts(status: PostStatus | "all" = "published") {
  const rows = (await (status === "all"
    ? sql()`SELECT t AS tag, COUNT(*)::int AS count FROM posts, UNNEST(tags) t GROUP BY t ORDER BY count DESC, t`
    : sql()`SELECT t AS tag, COUNT(*)::int AS count FROM posts, UNNEST(tags) t
            WHERE status = ${status} GROUP BY t ORDER BY count DESC, t`)) as Row[];
  return rows.map((r) => ({ tag: String(r.tag), count: Number(r.count) }));
}

/* ------------------------------------------------------------- mutations */

async function uniqueSlug(base: string, excludeId?: number) {
  const rows = (await sql()`SELECT slug FROM posts WHERE (slug = ${base} OR slug LIKE ${base + "-%"})
    AND id IS DISTINCT FROM ${excludeId ?? null}`) as Row[];
  const taken = new Set(rows.map((r) => String(r.slug)));
  if (!taken.has(base)) return base;
  for (let n = 2; ; n++) if (!taken.has(`${base}-${n}`)) return `${base}-${n}`;
}

type Clean = Extract<ReturnType<typeof validatePostInput>, { ok: true }>["value"];

async function write(v: Clean, existing: Post | null, by: string | null) {
  const slug = await uniqueSlug(v.slug, existing?.id);
  const publishedAt =
    v.publishedAt ?? existing?.publishedAt ?? (v.status === "published" ? new Date().toISOString() : null);
  const minutes = readingMinutes(v.contentHtml);
  const db = sql();

  if (v.featured) {
    await db`UPDATE posts SET featured = FALSE WHERE featured AND id IS DISTINCT FROM ${existing?.id ?? null}`;
  }

  const values = [
    slug, v.title, v.excerpt, v.contentHtml, v.coverImage, v.topic, v.tags, v.status, v.featured,
    v.externalUrl, v.metaDescription, v.spark ? JSON.stringify(v.spark) : null,
    v.poll ? JSON.stringify(v.poll) : null, JSON.stringify(v.sources), v.changeNote, minutes, publishedAt,
    v.commentsOpen,
  ];

  const rows = (existing
    ? await db.query(
        `UPDATE posts SET slug=$1, title=$2, excerpt=$3, content_html=$4, cover_image=$5, topic=$6, tags=$7,
           status=$8, featured=$9, external_url=$10, meta_description=$11, spark=$12, poll=$13, sources=$14,
           change_note=$15, reading_minutes=$16, published_at=$17, comments_open=$18, updated_at=NOW(), updated_by=$19
         WHERE id=$20 RETURNING *, ${TOPIC_NAME}`,
        [...values, by, existing.id],
      )
    : await db.query(
        `INSERT INTO posts (slug, title, excerpt, content_html, cover_image, topic, tags, status, featured,
           external_url, meta_description, spark, poll, sources, change_note, reading_minutes, published_at,
           comments_open, created_by, updated_by)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$19) RETURNING *, ${TOPIC_NAME}`,
        [...values, by],
      )) as Row[];
  return toPost(rows[0]);
}

/** `by` is the signed-in admin's email, recorded as the post's creator. */
export async function createPost(raw: unknown, by: string | null = null) {
  const v = validatePostInput(raw);
  if (!v.ok) return v;
  if (v.value.topic && !(await topicExists(v.value.topic))) return topicGone();
  return { ok: true as const, post: await write(v.value, null, by) };
}

/** Updates a post. Fields left out of `raw` keep their current values. */
export async function updatePost(id: number, raw: unknown, by: string | null = null) {
  const existing = await getPostById(id);
  if (!existing) return { ok: false as const, notFound: true, errors: { form: "Post not found." } as FieldErrors };
  const v = validatePostInput({ ...existing, ...(raw as object) });
  if (!v.ok) return v;
  if (v.value.topic && v.value.topic !== existing.topic && !(await topicExists(v.value.topic))) return topicGone();
  return { ok: true as const, post: await write(v.value, existing, by) };
}

export async function deletePost(id: number) {
  const rows = (await sql()`DELETE FROM posts WHERE id = ${id} RETURNING id`) as Row[];
  return rows.length > 0;
}
