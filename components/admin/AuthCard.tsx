import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { site } from "@/lib/site";

/** The centred card used by the sign-in, forgot-password and reset-password pages. */
export function AuthCard({ title, intro, children }: { title: string; intro?: ReactNode; children: ReactNode }) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-nest-950 px-5 py-12">
      {/* The client's gold logo artwork, which is made for dark backgrounds, so it sits above the white card. */}
      <Link href="/" aria-label={`${site.name}, home`} className="mb-8 rounded-lg">
        <Image src="/images/logo-gold.png" alt={`${site.name} Tax Advisory`} width={1056} height={309} priority className="h-14 w-auto sm:h-16" />
      </Link>
      <div className="w-full max-w-[400px] border border-line bg-white p-8 rounded-xl">
        <h1 className="mb-2 mt-0 font-display text-3xl font-semibold">{title}</h1>
        {intro ? <p className="mb-6 mt-0 text-sm leading-relaxed text-muted">{intro}</p> : <div className="mb-4" />}
        {children}
      </div>
    </main>
  );
}
