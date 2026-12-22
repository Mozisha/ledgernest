import Image from "next/image";
import Link from "next/link";
import { logout } from "@/app/admin/actions";
import { AdminNav } from "@/components/admin/AdminNav";
import { buttonClass } from "@/components/Button";
import { commentCounts } from "@/lib/server/comments";
import { hasDb } from "@/lib/server/db";
import { site } from "@/lib/site";

async function pendingComments() {
  if (!hasDb()) return 0;
  try {
    return (await commentCounts()).pending;
  } catch {
    return 0;
  }
}

export async function AdminBar({ email }: { email: string }) {
  const pending = await pendingComments();
  return (
    // Styled like the website's navbar: deep brand colour, gold logo, pill links and a gold-accent hairline.
    <header className="sticky top-0 z-40 bg-nest-950 text-ivory shadow-[0_1px_0_color-mix(in_oklab,var(--color-accent-light)_12%,transparent)]">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-5 py-4 md:px-8">
        <div className="flex min-w-0 flex-wrap items-center gap-x-6 gap-y-3">
          <Link href="/admin" aria-label={`${site.name} admin`} className="flex items-center gap-3 hover:no-underline">
            <Image src="/images/logo-gold.png" alt="" width={1056} height={309} className="h-10 w-auto sm:h-11" />
            <span className="rounded-full border border-accent-light/30 px-2.5 py-0.5 text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-accent-light">
              Admin
            </span>
          </Link>
          <AdminNav pending={pending} />
        </div>
        <div className="flex items-center gap-3 text-sm">
          <Link href="/" target="_blank" className="hidden text-ivory/75 hover:text-ivory hover:no-underline sm:inline">
            View site ↗
          </Link>
          <Link href="/admin/account" className="hidden max-w-[220px] truncate text-ivory/60 hover:text-ivory hover:no-underline md:inline" title="Account and password">
            {email}
          </Link>
          <form action={logout}>
            <button type="submit" className={buttonClass("outline-light", "px-5 py-2.5 text-[0.85rem]")}>
              Sign out
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
