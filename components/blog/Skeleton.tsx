// Skeleton placeholders shown while a page's data loads. Each one mirrors the
// shape of the real content so the page doesn't jump when it arrives.
// Screen readers hear a single "Loading" status instead of empty boxes.

import type { ReactNode } from "react";

/** One grey shimmer block. Size it with className (h-*, w-*, aspect-*), or `w` for an exact width. */
export function Bone({ className = "", w }: { className?: string; w?: number | string }) {
  const style = w === undefined ? undefined : { width: typeof w === "number" ? `${w}px` : w };
  return <div aria-hidden="true" className={`skeleton rounded-md ${className}`} style={style} />;
}

/** Wraps a skeleton so assistive tech announces loading once. */
export function SkeletonRegion({ label = "Loading", children, className = "" }: { label?: string; children: ReactNode; className?: string }) {
  return (
    <div role="status" aria-live="polite" aria-busy="true" className={className}>
      <span className="sr-only">{label}…</span>
      {children}
    </div>
  );
}

/* ------------------------------------------------------------- public */

/** Matches PostCard: picture, topic, two-line title, two-line summary, date. */
export function CardSkeleton() {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-xl border border-line bg-white">
      <Bone className="aspect-[16/9] w-full rounded-none" />
      <div className="flex flex-1 flex-col p-4">
        <Bone className="mb-2.5 h-2.5 w-20" />
        <Bone className="mb-1.5 h-4 w-full" />
        <Bone className="mb-3 h-4 w-3/4" />
        <Bone className="mb-1.5 h-3 w-full" />
        <Bone className="h-3 w-5/6" />
        <div className="mt-auto flex gap-3 pt-4">
          <Bone className="h-3 w-24" />
          <Bone className="h-3 w-12" />
        </div>
      </div>
    </div>
  );
}

/** Matches PostGrid's columns. */
export function CardGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: count }, (_, i) => (
        <CardSkeleton key={i} />
      ))}
    </div>
  );
}

/** The /blogs body: topic pills, tags, result count and the card grid. */
export function BlogsBodySkeleton() {
  return (
    <SkeletonRegion label="Loading blogs" className="px-5 pb-16 pt-8 md:px-14">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex gap-2 overflow-hidden">
          {[88, 150, 120, 170, 130, 96].map((w, i) => (
            <Bone key={i} className="h-10 flex-none rounded-full" w={w} />
          ))}
        </div>
        <Bone className="h-10 w-44 rounded-lg" />
      </div>
      <div className="mb-8 flex flex-wrap gap-2">
        {[60, 74, 52, 90, 66].map((w, i) => (
          <Bone key={i} className="h-7 rounded-full" w={w} />
        ))}
      </div>
      <Bone className="mb-5 h-4 w-28" />
      <CardGridSkeleton />
    </SkeletonRegion>
  );
}

/** Matches a topic page: label, big title, count, card grid. */
export function TopicPageSkeleton() {
  return (
    <SkeletonRegion label="Loading topic" className="px-5 pb-14 pt-12 md:px-14 md:pt-20">
      <Bone className="mb-4 h-3 w-14" />
      <Bone className="mb-3 h-12 w-[min(560px,90%)] md:h-16" />
      <Bone className="mb-8 h-4 w-16" />
      <CardGridSkeleton count={4} />
    </SkeletonRegion>
  );
}

/** Matches the blog article: topic, title, summary, meta, cover, paragraphs. */
export function ArticleSkeleton() {
  return (
    <SkeletonRegion label="Loading blog" className="mx-auto box-border max-w-[760px] px-6 pb-16 pt-14">
      <Bone className="mb-5 h-3 w-32" />
      <Bone className="mb-3 h-10 w-full md:h-12" />
      <Bone className="mb-6 h-10 w-2/3 md:h-12" />
      <Bone className="mb-2 h-5 w-full" />
      <Bone className="mb-7 h-5 w-4/5" />
      <div className="mb-8 flex gap-4">
        <Bone className="h-3.5 w-28" />
        <Bone className="h-3.5 w-20" />
      </div>
      <Bone className="mb-10 aspect-[16/9] w-full rounded-xl" />
      {[100, 96, 92, 70].map((w, i) => (
        <Bone key={i} className="mb-3 h-4" w={`${w}%`} />
      ))}
      <div className="h-6" />
      {[98, 94, 88].map((w, i) => (
        <Bone key={i} className="mb-3 h-4" w={`${w}%`} />
      ))}
    </SkeletonRegion>
  );
}

/* -------------------------------------------------------------- admin */

/** Stand-in for the dark admin bar while the signed-in admin is checked. */
export function AdminBarSkeleton() {
  return (
    <div aria-hidden="true" className="flex items-center justify-between gap-3 bg-ink px-5 py-3 md:px-8">
      <div className="flex items-center gap-4">
        <div className="h-8 w-8 rounded-lg bg-ivory/15" />
        <div className="h-4 w-48 rounded bg-ivory/15" />
        <div className="hidden h-3 w-24 rounded bg-ivory/10 sm:block" />
      </div>
      <div className="flex items-center gap-4">
        <div className="hidden h-3 w-32 rounded bg-ivory/10 sm:block" />
        <div className="h-10 w-20 rounded-lg bg-ivory/10" />
      </div>
    </div>
  );
}

/** A bordered table with a header row and placeholder rows. */
export function TableSkeleton({ columns, rows = 6 }: { columns: string[]; rows?: number }) {
  return (
    <div className="overflow-hidden rounded-xl border border-line bg-white">
      <div className="flex gap-4 bg-cream px-4 py-3.5">
        {columns.map((w, i) => (
          <Bone key={i} className={`h-3 ${w}`} />
        ))}
      </div>
      {Array.from({ length: rows }, (_, r) => (
        <div key={r} className="flex items-center gap-4 border-t border-line px-4 py-4">
          {columns.map((w, i) =>
            i === 0 ? (
              <div key={i} className={w}>
                <Bone className="mb-2 h-4 w-11/12" />
                <Bone className="h-3 w-1/2" />
              </div>
            ) : (
              <Bone key={i} className={`h-4 ${w}`} />
            ),
          )}
        </div>
      ))}
    </div>
  );
}

/** Admin posts list: heading, tabs, filters, table. */
export function AdminPostsSkeleton() {
  return (
    <>
      <AdminBarSkeleton />
      <SkeletonRegion label="Loading posts" className="px-5 py-8 md:px-8">
        <div className="mb-6 flex items-center justify-between gap-4">
          <Bone className="h-10 w-32" />
          <Bone className="h-12 w-36 rounded-lg" />
        </div>
        <div className="mb-5 flex gap-6 border-b border-line pb-3">
          <Bone className="h-4 w-8" />
          <Bone className="h-4 w-8" />
          <Bone className="h-4 w-12" />
        </div>
        <div className="mb-5 flex flex-wrap gap-3">
          <Bone className="h-10 flex-[1_1_300px] rounded-lg" />
          <Bone className="h-10 w-56 rounded-lg" />
          <Bone className="h-10 w-32 rounded-lg" />
          <Bone className="h-10 w-44 rounded-lg" />
          <Bone className="h-10 w-20 rounded-lg" />
        </div>
        <TableSkeleton columns={["flex-[3]", "w-14", "flex-1", "flex-[1.4]", "w-28", "w-9"]} rows={8} />
      </SkeletonRegion>
    </>
  );
}

/** Admin topics page: heading, intro, add form, table. */
export function AdminTopicsSkeleton() {
  return (
    <>
      <AdminBarSkeleton />
      <SkeletonRegion label="Loading topics" className="mx-auto max-w-[1040px] px-5 py-8 md:px-8">
        <Bone className="mb-3 h-10 w-36" />
        <Bone className="mb-2 h-4 w-full" />
        <Bone className="mb-8 h-4 w-2/3" />
        <div className="mb-6 rounded-xl border border-line bg-white p-5">
          <Bone className="mb-2 h-3.5 w-20" />
          <div className="flex gap-2">
            <Bone className="h-11 flex-1 rounded-lg" />
            <Bone className="h-11 w-32 rounded-lg" />
          </div>
        </div>
        <TableSkeleton columns={["flex-[3]", "w-16", "flex-[1.4]", "w-28", "w-9"]} rows={6} />
      </SkeletonRegion>
    </>
  );
}

/** Post editor: action bar, title, summary, toolbar, content and sidebar cards. */
export function EditorSkeleton({ label = "Loading editor" }: { label?: string }) {
  return (
    <>
      <AdminBarSkeleton />
      <SkeletonRegion label={label}>
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3 md:px-8">
          <div className="flex items-center gap-3">
            <Bone className="h-4 w-20" />
            <Bone className="h-5 w-12 rounded-full" />
          </div>
          <div className="flex gap-2">
            <Bone className="h-11 w-24 rounded-lg" />
            <Bone className="h-11 w-24 rounded-lg" />
          </div>
        </div>
        <div className="grid gap-8 px-5 py-8 md:px-8 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div>
            <Bone className="mb-6 h-12 w-3/4" />
            <Bone className="mb-2 h-3.5 w-28" />
            <Bone className="mb-6 h-20 w-full rounded-xl" />
            <div className="overflow-hidden rounded-xl border border-line bg-white">
              <div className="flex flex-wrap gap-1.5 border-b border-line p-2">
                {Array.from({ length: 16 }, (_, i) => (
                  <Bone key={i} className="h-8 w-8 rounded-lg" />
                ))}
              </div>
              <div className="space-y-3 p-5">
                {[100, 96, 90, 98, 72, 0, 94, 88, 60].map((w, i) =>
                  w ? <Bone key={i} className="h-4" w={`${w}%`} /> : <div key={i} className="h-3" />,
                )}
              </div>
            </div>
          </div>
          <div className="space-y-5">
            {[3, 2, 3].map((n, c) => (
              <div key={c} className="rounded-xl border border-line bg-white p-4">
                <Bone className="mb-4 h-4 w-28" />
                {Array.from({ length: n }, (_, i) => (
                  <Bone key={i} className="mb-3 h-10 w-full rounded-lg" />
                ))}
              </div>
            ))}
          </div>
        </div>
      </SkeletonRegion>
    </>
  );
}
