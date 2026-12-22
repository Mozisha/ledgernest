"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { label: "Posts", href: "/admin" },
  { label: "Topics", href: "/admin/topics" },
  { label: "Comments", href: "/admin/comments" },
  { label: "Account", href: "/admin/account" },
];

/** The admin's section links, styled like the website's navbar pills, with the current section highlighted. */
export function AdminNav({ pending }: { pending: number }) {
  const path = usePathname();
  const active = (href: string) =>
    href === "/admin" ? path === "/admin" || path.startsWith("/admin/posts") || path === "/admin/new" : path.startsWith(href);
  return (
    <nav aria-label="Admin" className="-mx-1 overflow-x-auto px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <ul className="m-0 flex w-max list-none items-center gap-1 rounded-full border border-ivory/10 bg-ivory/[0.04] p-1.5">
        {links.map((l) => {
          const on = active(l.href);
          return (
            <li key={l.href}>
              <Link
                href={l.href}
                aria-current={on ? "page" : undefined}
                className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-[0.86rem] transition-colors duration-300 hover:no-underline ${
                  on ? "bg-accent-light text-nest-950" : "text-ivory/75 hover:text-ivory"
                }`}
              >
                {l.label}
                {l.href === "/admin/comments" && pending ? (
                  <span className="rounded-full bg-accent px-1.5 py-px text-[11px] font-semibold leading-4 text-nest-950">
                    {pending}
                    <span className="sr-only"> waiting for approval</span>
                  </span>
                ) : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
