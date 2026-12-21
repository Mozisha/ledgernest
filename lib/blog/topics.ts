// Topics live in the database (table "topics", managed at /admin/topics).
// This list is only the starting set and the fallback when the database is unreachable.

export type Topic = { slug: string; name: string };

export const defaultTopics: Topic[] = [
  { slug: "tax-updates", name: "Tax Updates" },
  { slug: "vat", name: "VAT" },
  { slug: "bookkeeping", name: "Bookkeeping" },
  { slug: "small-business-finance", name: "Small Business Finance" },
  { slug: "uk-and-ireland", name: "UK & Ireland" },
];

export function findTopic(list: readonly Topic[], slug: string | null | undefined) {
  return slug ? list.find((t) => t.slug === slug) : undefined;
}
