// Shared by the server and the admin UI.

export type PostStatus = "draft" | "published";

export type Spark = { claim: string; figure: string; measures: string; takeaway: string };
export type Poll = { question: string; options: string[] };
export type Source = { claim: string; source: string; url: string; checked: string };

export type PostSummary = {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  coverImage: string | null;
  topic: string | null;
  tags: string[];
  status: PostStatus;
  featured: boolean;
  externalUrl: string | null;
  readingMinutes: number;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  /** Admin email that created / last saved the post. Admin-only: stripped from public API responses. */
  /** Display name of the post's topic (null when it has none). */
  topicName: string | null;
  createdBy: string | null;
  updatedBy: string | null;
};

export type Post = PostSummary & {
  contentHtml: string;
  metaDescription: string;
  spark: Spark | null;
  poll: Poll | null;
  sources: Source[];
  changeNote: string | null;
  /** Readers can comment on this post. */
  commentsOpen: boolean;
};

/** What the editor sends when creating or updating a post. */
export type PostInput = {
  title: string;
  slug?: string;
  excerpt?: string;
  contentHtml?: string;
  coverImage?: string | null;
  topic?: string | null;
  tags?: string[];
  status?: PostStatus;
  featured?: boolean;
  externalUrl?: string | null;
  metaDescription?: string;
  spark?: Spark | null;
  poll?: Poll | null;
  sources?: Source[];
  changeNote?: string | null;
  publishedAt?: string | null;
  commentsOpen?: boolean;
};

/** Removes admin-only fields (who created / edited) before sending a post to the public. */
export function publicView<T extends PostSummary>(p: T): Omit<T, "createdBy" | "updatedBy"> {
  const { createdBy: _c, updatedBy: _u, ...rest } = p;
  void _c;
  void _u;
  return rest;
}

export const sortOptions = {
  newest: "Newest first",
  oldest: "Oldest first",
  updated: "Recently updated",
  title: "Title A–Z",
} as const;

export type SortKey = keyof typeof sortOptions;

export type PostFilters = {
  status?: PostStatus | "all";
  q?: string;
  topic?: string;
  tag?: string;
  sort?: SortKey;
  page?: number;
  perPage?: number;
};

export function postHref(p: Pick<PostSummary, "slug" | "externalUrl">) {
  return p.externalUrl || `/blog/${p.slug}`;
}

export function formatDate(iso: string | null | undefined) {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function slugify(text: string) {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function normalizeTag(tag: string) {
  return tag.trim().toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "").slice(0, 40);
}
