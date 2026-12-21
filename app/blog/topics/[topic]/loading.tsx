import { BlogTopBand } from "@/components/blog/BlogTopBand";
import { TopicPageSkeleton } from "@/components/blog/Skeleton";

// Shown while a topic page loads (first visit to a new topic, or slow connections).
export default function Loading() {
  return (
    <main>
      <BlogTopBand />
      <TopicPageSkeleton />
    </main>
  );
}
