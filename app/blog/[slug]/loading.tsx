import { BlogTopBand } from "@/components/blog/BlogTopBand";
import { ArticleSkeleton } from "@/components/blog/Skeleton";

// Shown while a blog post loads (first visit to a new post, or slow connections).
export default function Loading() {
  return (
    <main>
      <BlogTopBand />
      <ArticleSkeleton />
    </main>
  );
}
