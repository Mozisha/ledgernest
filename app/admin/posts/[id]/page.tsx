import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AdminBar } from "@/components/admin/AdminBar";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { PostEditor } from "@/components/admin/PostEditor";
import { requireAdmin } from "@/lib/server/auth";
import { getPostById, tagCounts } from "@/lib/server/posts";
import { listTopicsFresh } from "@/lib/server/topics";
import { site } from "@/lib/site";
import { defaultTopics } from "@/lib/blog/topics";
import { EditorSkeleton } from "@/components/blog/Skeleton";

export const metadata: Metadata = { title: "Edit post" };

export default function EditPostPage(props: PageProps<"/admin/posts/[id]">) {
  return (
    <Suspense fallback={<EditorSkeleton />}>
      <EditPost params={props.params} />
    </Suspense>
  );
}

async function EditPost({ params }: { params: PageProps<"/admin/posts/[id]">["params"] }) {
  const admin = await requireAdmin();
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const [post, tags, topics] = await Promise.all([
    getPostById(id),
    tagCounts("all").catch(() => []),
    listTopicsFresh().catch(() => defaultTopics),
  ]);
  if (!post) notFound();

  return (
    <>
      <AdminBar email={admin.email!} />
      <PostEditor key={post.id} post={post} siteUrl={site.url} tagSuggestions={tags.map((t) => t.tag)} topics={topics} />
      <div className="flex justify-end border-t border-line px-5 py-6 md:px-8">
        <DeleteButton id={post.id} title={post.title} redirectAfter />
      </div>
    </>
  );
}
