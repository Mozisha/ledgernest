import Image from "next/image";
import Link from "next/link";
import { logout } from "@/app/admin/actions";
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
    <header className="flex flex-wrap items-center justify-between gap-3 bg-ink px-5 py-3 text-ivory md:px-8">
      <div className="flex flex-wrap items-center gap-5">
        <Link href="/admin" aria-label={`${site.name} admin`} className="flex items-center gap-3 font-display text-xl font-semibold text-ivory hover:no-underline">
          <Image src="/images/logo-gold.png" alt="" width={1056} height={309} className="h-9 w-auto" />
          <span className="border-l border-ivory/25 pl-3">Admin</span>
        </Link>
        <nav aria-label="Admin" className="flex items-center gap-4 text-sm">
          <Link href="/admin" className="text-ivory">Posts</Link>
          <Link href="/admin/topics" className="text-ivory">Topics</Link>
          <Link href="/admin/comments" className="inline-flex items-center gap-1.5 text-ivory">
            Comments
            {pending ? (
              <span className="rounded-full bg-nest-800 px-1.5 py-px text-[11px] font-semibold leading-4 text-white">
                {pending}
                <span className="sr-only"> waiting for approval</span>
              </span>
            ) : null}
          </Link>
          <Link href="/admin/account" className="text-ivory">Account</Link>
          <Link href="/" target="_blank" className="text-accent-light">View site ↗</Link>
        </nav>
      </div>
      <div className="flex items-center gap-4 text-sm">
        <Link href="/admin/account" className="text-ivory/70" title="Account and password">{email}</Link>
        <form action={logout}>
          <button type="submit" className="min-h-10 border border-ivory/40 px-3 text-ivory rounded-lg">Sign out</button>
        </form>
      </div>
    </header>
  );
}
