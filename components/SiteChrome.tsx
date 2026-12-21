"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";

/** Shows the site's navbar, footer and chat everywhere except the blog admin, which has its own bar. */
export function SiteChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (pathname === "/admin" || pathname.startsWith("/admin/")) return null;
  return <>{children}</>;
}
