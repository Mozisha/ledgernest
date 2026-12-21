import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BlogArticle } from "@/components/blog/BlogArticle";
import { requireAdmin } from "@/lib/server/auth";
import { getPostById } from "@/lib/server/posts";
import { ArticleSkeleton } from "@/components/blog/Skeleton";

export const metadata: Metadata = { title: "Preview" };

export default function PreviewPage(props: PageProps<"/admin/posts/[id]/preview">) {
  return (
    <Suspense fallback={<ArticleSkeleton />}>
      <Preview params={props.params} />
    </Suspense>
  );
}

async function Preview({ params }: { params: PageProps<"/admin/posts/[id]/preview">["params"] }) {
  await requireAdmin();
  const post = await getPostById(Number((await params).id));
  if (!post) notFound();
  return (
    <>
      <p className="m-0 bg-nest-800 px-5 py-2 text-center text-sm font-semibold text-white">
        Preview of the last saved version{post.status === "draft" ? ". This draft isn't public yet." : "."}
      </p>
      <BlogArticle post={post} related={[]} />
    </>
  );
}
