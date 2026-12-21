import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminBar } from "@/components/admin/AdminBar";
import { PostEditor } from "@/components/admin/PostEditor";
import { requireAdmin } from "@/lib/server/auth";
import { tagCounts } from "@/lib/server/posts";
import { listTopicsFresh } from "@/lib/server/topics";
import { site } from "@/lib/site";
import { defaultTopics } from "@/lib/blog/topics";
import { EditorSkeleton } from "@/components/blog/Skeleton";

export const metadata: Metadata = { title: "New post" };

export default function NewPostPage() {
  return (
    <Suspense fallback={<EditorSkeleton />}>
      <NewPost />
    </Suspense>
  );
}

async function NewPost() {
  const admin = await requireAdmin();
  const [tags, topics] = await Promise.all([tagCounts("all").catch(() => []), listTopicsFresh().catch(() => defaultTopics)]);
  return (
    <>
      <AdminBar email={admin.email!} />
      <PostEditor post={null} siteUrl={site.url} tagSuggestions={tags.map((t) => t.tag)} topics={topics} />
    </>
  );
}
