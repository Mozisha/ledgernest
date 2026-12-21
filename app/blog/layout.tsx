import type { Metadata } from "next";
import { HashLinks } from "@/components/blog/HashLinks";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  alternates: { types: { "application/rss+xml": [{ url: "/blog/feed.xml", title: `${site.name} blog` }] } },
};

/** Blog pages share the brand-coloured link styles (.blog-ui) of the original blog. */
export default function BlogLayout({ children }: LayoutProps<"/blog">) {
  return (
    <div className="blog-ui">
      {children}
      <HashLinks />
    </div>
  );
}
