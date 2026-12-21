import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { slugify } from "@/lib/blog/post-types";
import { defaultTopics, type Topic } from "@/lib/blog/topics";
import { hasDb, sql } from "./db";

// Topic storage. Public reads are cached under TOPICS_TAG; every change calls
// revalidateTag for both topics and posts (posts carry their topic's name).

export const TOPICS_TAG = "topics";

export type AdminTopic = Topic & {
  position: number;
  postCount: number;
  createdBy: string | null;
  updatedBy: string | null;
  updatedAt: string;
};

type Row = Record<string, unknown>;
type Result = { ok: true } | { ok: false; error: string };

async function readTopics(): Promise<Topic[]> {
  const rows = (await sql()`SELECT slug, name FROM topics ORDER BY position, LOWER(name)`) as Row[];
  return rows.map((r) => ({ slug: String(r.slug), name: String(r.name) }));
}

/** Topics in display order, for the public site. Falls back to the starting set if the database is down. */
export async function getTopics(): Promise<Topic[]> {
  "use cache";
  cacheTag(TOPICS_TAG);
  cacheLife("max");
  if (!hasDb()) return defaultTopics;
  try {
    return await readTopics();
  } catch (err) {
    console.error("[topics] database read failed:", err);
    return defaultTopics;
  }
}

/** Uncached list for the admin area and for validating a post's topic. */
export async function listTopicsFresh(): Promise<Topic[]> {
  return readTopics();
}

export async function topicExists(slug: string) {
  const rows = (await sql()`SELECT 1 FROM topics WHERE slug = ${slug}`) as Row[];
  return rows.length > 0;
}

/** Every topic with how many posts (live or draft) use it. */
export async function listTopicsForAdmin(): Promise<AdminTopic[]> {
  const rows = (await sql()`
    SELECT t.slug, t.name, t.position, t.created_by, t.updated_by, t.updated_at,
           (SELECT COUNT(*)::int FROM posts p WHERE p.topic = t.slug) AS post_count
    FROM topics t ORDER BY t.position, LOWER(t.name)`) as Row[];
  return rows.map((r) => ({
    slug: String(r.slug),
    name: String(r.name),
    position: Number(r.position),
    postCount: Number(r.post_count),
    createdBy: (r.created_by as string) || null,
    updatedBy: (r.updated_by as string) || null,
    updatedAt: new Date(r.updated_at as string).toISOString(),
  }));
}

function cleanName(raw: unknown): { name: string } | { error: string } {
  const name = (typeof raw === "string" ? raw : "").replace(/\s+/g, " ").trim();
  if (name.length < 2) return { error: "Give the topic a name of at least 2 characters." };
  if (name.length > 60) return { error: "Keep the name under 60 characters." };
  return { name };
}

async function nameTaken(name: string, exceptSlug?: string) {
  const rows = (await sql()`SELECT slug FROM topics WHERE LOWER(name) = LOWER(${name})`) as Row[];
  return rows.some((r) => r.slug !== exceptSlug);
}

export async function createTopic(rawName: unknown, by: string): Promise<Result> {
  const c = cleanName(rawName);
  if ("error" in c) return { ok: false, error: c.error };
  const base = slugify(c.name).slice(0, 60).replace(/-+$/, "");
  if (!base) return { ok: false, error: "The name needs some letters or numbers." };
  if (await nameTaken(c.name)) return { ok: false, error: "A topic with that name already exists." };

  const taken = new Set(
    ((await sql()`SELECT slug FROM topics WHERE slug = ${base} OR slug LIKE ${base + "-%"}`) as Row[]).map((r) => String(r.slug)),
  );
  let slug = base;
  for (let n = 2; taken.has(slug); n++) slug = `${base}-${n}`;

  await sql()`
    INSERT INTO topics (slug, name, position, created_by, updated_by)
    VALUES (${slug}, ${c.name}, (SELECT COALESCE(MAX(position), 0) + 1 FROM topics), ${by}, ${by})`;
  return { ok: true };
}

export async function renameTopic(slug: string, rawName: unknown, by: string): Promise<Result> {
  const c = cleanName(rawName);
  if ("error" in c) return { ok: false, error: c.error };
  if (await nameTaken(c.name, slug)) return { ok: false, error: "Another topic already has that name." };
  const rows = (await sql()`
    UPDATE topics SET name = ${c.name}, updated_at = NOW(), updated_by = ${by}
    WHERE slug = ${slug} RETURNING slug`) as Row[];
  return rows.length ? { ok: true } : { ok: false, error: "That topic no longer exists." };
}

/** Swaps a topic with its neighbour above (-1) or below (+1). */
export async function moveTopic(slug: string, dir: -1 | 1, by: string): Promise<Result> {
  const list = await listTopicsForAdmin();
  const i = list.findIndex((t) => t.slug === slug);
  const j = i + dir;
  if (i < 0) return { ok: false, error: "That topic no longer exists." };
  if (j < 0 || j >= list.length) return { ok: true };
  const order = list.map((t) => t.slug);
  [order[i], order[j]] = [order[j], order[i]];
  // Renumber everything 1..n so positions stay tidy.
  await sql().query(
    `UPDATE topics SET position = v.pos, updated_at = CASE WHEN topics.slug = $2 THEN NOW() ELSE updated_at END,
       updated_by = CASE WHEN topics.slug = $2 THEN $3 ELSE updated_by END
     FROM UNNEST($1::text[]) WITH ORDINALITY AS v(slug, pos) WHERE topics.slug = v.slug`,
    [order, slug, by],
  );
  return { ok: true };
}

export async function deleteTopic(slug: string): Promise<Result> {
  const used = (await sql()`SELECT COUNT(*)::int AS n FROM posts WHERE topic = ${slug}`) as Row[];
  const n = Number(used[0]?.n ?? 0);
  if (n > 0) {
    return { ok: false, error: `${n} ${n === 1 ? "post uses" : "posts use"} this topic. Move ${n === 1 ? "it" : "them"} to another topic first.` };
  }
  try {
    const rows = (await sql()`DELETE FROM topics WHERE slug = ${slug} RETURNING slug`) as Row[];
    return rows.length ? { ok: true } : { ok: false, error: "That topic no longer exists." };
  } catch {
    return { ok: false, error: "A post still uses this topic. Move it to another topic first." };
  }
}
