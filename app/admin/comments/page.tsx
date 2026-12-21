import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AdminBar } from "@/components/admin/AdminBar";
import { CommentManager } from "@/components/admin/CommentManager";
import { Pagination } from "@/components/admin/Pagination";
import { AdminPostsSkeleton } from "@/components/blog/Skeleton";
import type { CommentStatus } from "@/lib/blog/comment-types";
import { requireAdmin } from "@/lib/server/auth";
import { commentCounts, listCommentsForAdmin } from "@/lib/server/comments";
import { hasDb } from "@/lib/server/db";

export const metadata: Metadata = { title: "Comments" };

const TABS: { status: CommentStatus; label: string }[] = [
  { status: "pending", label: "Waiting" },
  { status: "approved", label: "Approved" },
  { status: "spam", label: "Spam" },
];

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || "";

export default function CommentsPage(props: PageProps<"/admin/comments">) {
  return (
    <Suspense fallback={<AdminPostsSkeleton />}>
      <Comments searchParams={props.searchParams} />
    </Suspense>
  );
}

async function Comments({ searchParams }: { searchParams: PageProps<"/admin/comments">["searchParams"] }) {
  const admin = await requireAdmin();
  const sp = await searchParams;
  const status = (TABS.find((t) => t.status === one(sp.status))?.status ?? "pending") as CommentStatus;
  const page = Number(one(sp.page)) || 1;

  if (!hasDb()) {
    return (
      <>
        <AdminBar email={admin.email!} />
        <p className="m-8 rounded-xl border border-nest-800 bg-white p-5">The database isn&rsquo;t connected.</p>
      </>
    );
  }

  const [counts, r] = await Promise.all([commentCounts(), listCommentsForAdmin({ status, page, perPage: 20 })]);
  const href = (s: CommentStatus, p = 1) => `/admin/comments?status=${s}${p > 1 ? `&page=${p}` : ""}`;

  return (
    <>
      <AdminBar email={admin.email!} />
      <main className="px-5 py-8 font-sans md:px-8">
        <h1 className="m-0 font-display text-4xl font-semibold">Comments</h1>
        <p className="mb-6 mt-2 max-w-[720px] text-muted">
          Readers&rsquo; comments wait here until you approve them. Your replies appear straight away, marked
          &ldquo;Author&rdquo;.
        </p>

        <nav aria-label="Comment status" className="mb-5 flex gap-1 border-b border-line">
          {TABS.map((t) => (
            <Link
              key={t.status}
              href={href(t.status)}
              aria-current={status === t.status ? "page" : undefined}
              className={`-mb-px inline-flex items-center gap-2 border-b-2 px-3 py-2.5 text-sm font-semibold hover:no-underline ${
                status === t.status ? "border-nest-800 text-ink" : "border-transparent text-muted hover:text-ink"
              }`}
            >
              {t.label}
              <span
                className={`rounded-full px-1.5 text-[11px] leading-5 ${
                  t.status === "pending" && counts.pending ? "bg-nest-800 text-white" : "bg-cream text-muted"
                }`}
              >
                {counts[t.status]}
              </span>
            </Link>
          ))}
        </nav>

        {r.comments.length === 0 ? (
          <div className="rounded-xl border border-dashed border-line bg-white p-10 text-center text-muted">
            {status === "pending" ? "Nothing waiting. You're all caught up." : status === "spam" ? "No spam." : "No approved comments yet."}
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-line bg-white">
            <CommentManager comments={r.comments} status={status} />
            <Pagination
              page={r.page}
              pages={r.pages}
              perPage={r.perPage}
              shown={r.comments.length}
              total={r.total}
              noun={["comment", "comments"]}
              href={(n) => href(status, n)}
            />
          </div>
        )}
      </main>
    </>
  );
}
