import { Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AdminBar } from "@/components/admin/AdminBar";
import { Pagination } from "@/components/admin/Pagination";
import { RowActions } from "@/components/admin/RowActions";
import { formatDate, postHref, sortOptions, type PostStatus, type SortKey } from "@/lib/blog/post-types";
import { requireAdmin } from "@/lib/server/auth";
import { hasDb } from "@/lib/server/db";
import { queryPosts } from "@/lib/server/posts";
import { listTopicsFresh } from "@/lib/server/topics";
import { defaultTopics } from "@/lib/blog/topics";
import { Select } from "@/components/blog/Select";
import { AdminPostsSkeleton } from "@/components/blog/Skeleton";

export const metadata: Metadata = { title: "Posts" };

export default function AdminHome(props: PageProps<"/admin">) {
  return (
    <Suspense fallback={<AdminPostsSkeleton />}>
      <Dashboard searchParams={props.searchParams} />
    </Suspense>
  );
}

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || "";

async function Dashboard({ searchParams }: { searchParams: PageProps<"/admin">["searchParams"] }) {
  const admin = await requireAdmin();
  const sp = await searchParams;
  const status = (one(sp.status) || "all") as PostStatus | "all";
  const page = Number(one(sp.page)) || 1;

  if (!hasDb()) {
    return (
      <>
        <AdminBar email={admin.email!} />
        <p className="m-8 border border-nest-800 bg-white p-5 rounded-xl">
          The database isn&rsquo;t connected yet. Add <code>DATABASE_URL</code> to <code>.env.local</code>, then run{" "}
          <code>npm run db:setup</code>.
        </p>
      </>
    );
  }

  const [r, topics] = await Promise.all([
    queryPosts({ status, q: one(sp.q), topic: one(sp.topic), tag: one(sp.tag), sort: one(sp.sort) as SortKey, page, perPage: 10 }),
    listTopicsFresh().catch(() => defaultTopics),
  ]);
  const f = r.filters;
  const qs = (over: Record<string, string | number>) => {
    const u = new URLSearchParams({ status: f.status, q: f.q, topic: f.topic, tag: f.tag, sort: f.sort, page: String(f.page) });
    for (const [k, v] of Object.entries(over)) u.set(k, String(v));
    for (const [k, v] of [...u.entries()]) if (!v || (k === "page" && v === "1")) u.delete(k);
    return `/admin?${u}`;
  };
  const sel = "min-h-10 rounded-lg border border-line bg-white px-2 text-sm";

  return (
    <>
      <AdminBar email={admin.email!} />
      <main className="px-5 py-8 md:px-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <h1 className="m-0 font-display text-4xl font-semibold">Posts</h1>
          <Link href="/admin/new" className="inline-flex min-h-12 items-center gap-2 bg-nest-800 px-5 font-semibold text-white hover:no-underline rounded-lg">
            <Plus size={18} /> New post
          </Link>
        </div>

        <nav aria-label="Status" className="mb-4 flex gap-1 border-b border-line text-sm font-semibold">
          {(["all", "published", "draft"] as const).map((s) => (
            <Link
              key={s}
              href={qs({ status: s, page: 1 })}
              aria-current={f.status === s ? "page" : undefined}
              className={`-mb-px border-b-[3px] px-3 py-2.5 ${f.status === s ? "border-nest-800 text-ink" : "border-transparent text-muted"}`}
            >
              {s === "all" ? "All" : s === "published" ? "Live" : "Drafts"}
            </Link>
          ))}
        </nav>

        <form method="get" action="/admin" className="mb-5 flex flex-wrap items-end gap-2">
          <input type="hidden" name="status" value={f.status} />
          <div className="flex-[1_1_240px]">
            <label htmlFor="q" className="mb-1 block text-xs font-semibold text-muted">Search</label>
            <input id="q" name="q" defaultValue={f.q} placeholder="Title, summary or tag" className={`${sel} w-full px-3`} />
          </div>
          <div>
            <label htmlFor="topic" className="mb-1 block text-xs font-semibold text-muted">Topic</label>
            <Select
              id="topic"
              name="topic"
              defaultValue={f.topic}
              options={[{ value: "", label: "All topics" }, ...topics.map((t) => ({ value: t.slug, label: t.name }))]}
              className="w-56"
            />
          </div>
          <div>
            <label htmlFor="tag" className="mb-1 block text-xs font-semibold text-muted">Tag</label>
            <input id="tag" name="tag" defaultValue={f.tag} placeholder="any" className={`${sel} w-32`} />
          </div>
          <div>
            <label htmlFor="sort" className="mb-1 block text-xs font-semibold text-muted">Sort</label>
            <Select
              id="sort"
              name="sort"
              defaultValue={f.sort}
              options={Object.entries(sortOptions).map(([value, label]) => ({ value, label }))}
              className="w-44"
            />
          </div>
          <button type="submit" className="min-h-10 bg-ink px-4 text-sm font-semibold text-ivory rounded-lg">Apply</button>
          {f.q || f.topic || f.tag || f.sort !== "newest" ? (
            <Link href={`/admin?status=${f.status}`} className="flex min-h-10 items-center px-2 text-sm rounded-lg">Clear</Link>
          ) : null}
        </form>

        {r.posts.length === 0 ? (
          <div className="rounded-xl border border-dashed border-line bg-white p-10 text-center">
            <p className="mb-4 mt-0 text-lg">No posts match.</p>
            <Link href="/admin/new" className="font-semibold">Write a new post →</Link>
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-line bg-white">
            <div className="relative overflow-x-auto">
              <table className="w-full min-w-[820px] border-collapse text-left text-sm">
                <caption className="sr-only">Posts, page {f.page} of {r.pages}</caption>
                <thead className="bg-cream text-xs uppercase tracking-wide text-muted">
                  <tr>
                    <th scope="col" className="px-4 py-3 font-semibold">Title</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Status</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Topic</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Author</th>
                    <th scope="col" className="px-4 py-3 font-semibold">Date</th>
                    <th scope="col" className="w-16 px-4 py-3 text-right font-semibold"><span className="sr-only">Actions</span></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {r.posts.map((p) => (
                    <tr key={p.id} className="align-top hover:bg-cream/50">
                      <td className="max-w-[340px] px-4 py-3">
                        <Link href={`/admin/posts/${p.id}`} className="font-semibold leading-snug text-ink">
                          {p.title}
                        </Link>
                        <div className="mt-1 flex flex-wrap gap-x-2 gap-y-1 text-xs text-muted">
                          {p.featured ? <span className="rounded-full bg-nest-800 px-2 py-0.5 font-semibold text-white">Featured</span> : null}
                          {p.externalUrl ? <span className="rounded-full border border-line px-2 py-0.5">External link</span> : null}
                          {p.tags.map((t) => (
                            <Link key={t} href={qs({ tag: t, page: 1 })} className="text-muted">#{t}</Link>
                          ))}
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <span className={`rounded-full px-2 py-0.5 text-xs font-semibold uppercase tracking-wide ${p.status === "published" ? "bg-nest-900 text-ivory" : "bg-cream text-muted"}`}>
                          {p.status === "published" ? "Live" : "Draft"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-muted">{p.topicName ?? "—"}</td>
                      <td className="px-4 py-3 text-muted">
                        <div className="max-w-[200px] truncate" title={p.createdBy ?? undefined}>{p.createdBy ?? "Not recorded"}</div>
                        {p.updatedBy && p.updatedBy !== p.createdBy ? (
                          <div className="max-w-[200px] truncate text-xs" title={p.updatedBy}>edited by {p.updatedBy}</div>
                        ) : null}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-muted">
                        <div>{formatDate(p.status === "published" ? p.publishedAt : p.updatedAt)}</div>
                        <div className="text-xs">{p.status === "published" ? "Published" : "Last edited"}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end">
                          <RowActions id={p.id} title={p.title} live={p.status === "published"} viewHref={postHref(p)} />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <Pagination
              page={f.page}
              pages={r.pages}
              perPage={f.perPage}
              shown={r.posts.length}
              total={r.total}
              noun={["post", "posts"]}
              href={(n) => qs({ page: n })}
            />
          </div>
        )}
      </main>
    </>
  );
}
