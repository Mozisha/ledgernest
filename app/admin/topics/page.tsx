import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminBar } from "@/components/admin/AdminBar";
import { TopicManager } from "@/components/admin/TopicManager";
import { requireAdmin } from "@/lib/server/auth";
import { hasDb } from "@/lib/server/db";
import { listTopicsForAdmin } from "@/lib/server/topics";
import { AdminTopicsSkeleton } from "@/components/blog/Skeleton";

export const metadata: Metadata = { title: "Topics" };

export default function TopicsPage() {
  return (
    <Suspense fallback={<AdminTopicsSkeleton />}>
      <Topics />
    </Suspense>
  );
}

async function Topics() {
  const admin = await requireAdmin();
  const topics = hasDb() ? await listTopicsForAdmin().catch(() => null) : null;

  return (
    <>
      <AdminBar email={admin.email!} />
      <main className="mx-auto max-w-[1040px] px-5 py-8 font-sans md:px-8">
        <h1 className="m-0 font-display text-4xl font-semibold">Topics</h1>
        <p className="mb-8 mt-2 text-muted">
          Topics group posts on the site. Each one gets its own page and appears in the topic filters. Renaming keeps
          the topic&rsquo;s web address, so shared links keep working.
        </p>
        {topics ? (
          <TopicManager topics={topics} />
        ) : (
          <p className="rounded-xl border border-nest-800 bg-white p-5">
            Couldn&rsquo;t load topics. Check the database connection and reload the page.
          </p>
        )}
      </main>
    </>
  );
}
