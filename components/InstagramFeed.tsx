import Image from "next/image";
import { cacheLife } from "next/cache";
import { ArrowUpRight } from "lucide-react";
import { site } from "@/lib/site";
import { SectionHeading } from "./SectionHeading";
import { RevealGroup, RevealItem } from "./Reveal";

type Size = { mediaUrl: string; width: number; height: number };
type Post = {
  id: string;
  permalink: string;
  mediaType: "IMAGE" | "VIDEO" | "CAROUSEL_ALBUM";
  sizes?: { small?: Size; medium?: Size; large?: Size };
  prunedCaption?: string;
  altText?: string;
};
type Feed = { username?: string; posts?: Post[] };

/**
 * The client's latest Instagram posts, from their Behold.so JSON feed. Behold's free plan allows 1,200 feed
 * requests a month and refreshes once a day, so the feed is fetched on the server and cached for a day:
 * visitors never call Behold themselves, only load the pictures from its image servers.
 */
async function getFeed(feedId: string): Promise<Feed | null> {
  "use cache";
  cacheLife("days");
  try {
    const res = await fetch(`https://feeds.behold.so/${feedId}`);
    if (!res.ok) return null;
    return (await res.json()) as Feed;
  } catch {
    return null;
  }
}

const instagram = site.social.find((s) => s.label === "Instagram");

export async function InstagramFeed() {
  if (!site.instagramFeedId) return null;
  const feed = await getFeed(site.instagramFeedId);
  const posts = (feed?.posts ?? []).filter((p) => p.sizes?.medium?.mediaUrl).slice(0, 6);
  // If the feed is down or empty, leave the section out rather than show a gap.
  if (posts.length === 0) return null;

  const handle = feed?.username ? `@${feed.username}` : "Instagram";
  return (
    <section className="py-16 sm:py-28">
      <div className="container-x">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            title={
              <>
                Follow along <em>on Instagram.</em>
              </>
            }
            intro="Tax tips, deadline reminders and a look behind the scenes."
          />
          {instagram && (
            <a
              href={instagram.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-2 text-[0.95rem] font-medium text-nest-900 hover:text-accent-deep"
            >
              {handle} <ArrowUpRight className="h-4 w-4" aria-hidden />
            </a>
          )}
        </div>
        <RevealGroup as="ul" className="mt-8 grid grid-cols-2 gap-3 sm:mt-12 sm:grid-cols-3 sm:gap-5 lg:grid-cols-6" stagger={0.06}>
          {posts.map((p) => (
            <RevealItem as="li" key={p.id}>
              <a
                href={p.permalink}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative block aspect-square overflow-hidden rounded-2xl bg-cream"
              >
                <Image
                  // Behold already serves sized webp images, so Next's image optimiser is skipped.
                  src={p.sizes!.medium!.mediaUrl}
                  alt={p.altText || p.prunedCaption?.slice(0, 120) || `Instagram post by ${handle}`}
                  fill
                  unoptimized
                  sizes="(min-width: 1024px) 16vw, (min-width: 640px) 33vw, 50vw"
                  className="object-cover transition-transform duration-700 ease-premium group-hover:scale-105"
                />
                <span className="sr-only">Opens on Instagram</span>
              </a>
            </RevealItem>
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}
