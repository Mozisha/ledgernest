import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CardCarousel } from "@/components/blog/CardCarousel";
import { PostCard } from "@/components/blog/PostCard";
import { SectionHeading } from "@/components/SectionHeading";
import { allPublished } from "@/lib/server/public-posts";

/** The newest blog posts as a slider on the home page, featured post first. Left out until something is published. */
export async function LatestPosts() {
  const all = await allPublished();
  const featured = all.find((p) => p.featured && !p.externalUrl);
  const posts = (featured ? [featured, ...all.filter((p) => p.id !== featured.id)] : all).slice(0, 12);
  if (!posts.length) return null;
  return (
    <section className="py-16 sm:py-28">
      <div className="container-x">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            title={
              <>
                Latest from <em>the blog.</em>
              </>
            }
            intro="Tax deadlines, rule changes and practical guides for small businesses."
          />
          <Link
            href="/blog"
            className="inline-flex shrink-0 items-center gap-2 text-[0.95rem] font-medium text-nest-900 hover:text-accent-deep"
          >
            See all articles <ArrowUpRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
        <div className="mt-8 sm:mt-12">
          <CardCarousel label="Latest articles">
            {posts.map((p) => (
              <PostCard key={p.id} post={p} featuredBadge={p.id === featured?.id} />
            ))}
          </CardCarousel>
        </div>
      </div>
    </section>
  );
}
