import { ArrowUpRight, Star } from "lucide-react";
import { site } from "@/lib/site";

/** "See our Google reviews" and "Leave a review" buttons. Left out until the client's Google links are in lib/site.ts. */
export function GoogleReviewLinks({ className = "" }: { className?: string }) {
  const links = site.googleReviews;
  if (!links) return null;
  const pill =
    "inline-flex items-center gap-2 rounded-full border border-nest-900/15 px-5 py-2.5 text-[0.9rem] text-nest-900 transition-all duration-500 ease-premium hover:-translate-y-0.5 hover:border-nest-900";
  return (
    <div className={`flex flex-wrap items-center justify-center gap-3 ${className}`}>
      <a href={links.readUrl} target="_blank" rel="noopener noreferrer" className={pill}>
        <Star className="h-4 w-4 fill-current text-[#f5b301]" aria-hidden />
        See our Google reviews
      </a>
      <a href={links.writeUrl} target="_blank" rel="noopener noreferrer" className={pill}>
        Leave us a review <ArrowUpRight className="h-4 w-4" aria-hidden />
      </a>
    </div>
  );
}
