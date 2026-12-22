import type { ReactNode } from "react";
import Link from "next/link";
import { LogoMark } from "@/components/Logo";
import { site } from "@/lib/site";

/** The centred card used by the sign-in, forgot-password and reset-password pages. */
export function AuthCard({ title, intro, children }: { title: string; intro?: ReactNode; children: ReactNode }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-nest-950 px-5 py-12">
      <div className="w-full max-w-[400px] border border-line bg-white p-8 rounded-xl">
        <Link href="/" aria-label={`${site.name}, home`} className="inline-flex items-center gap-2.5 rounded-lg font-display text-xl text-nest-900 hover:no-underline">
          <LogoMark className="h-10 w-10 text-nest-800" />
          {site.name}
        </Link>
        <h1 className="mb-2 mt-5 font-display text-3xl font-semibold">{title}</h1>
        {intro ? <p className="mb-6 mt-0 text-sm leading-relaxed text-muted">{intro}</p> : <div className="mb-4" />}
        {children}
      </div>
    </main>
  );
}
