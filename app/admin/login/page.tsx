import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "@/components/admin/LoginForm";
import { LogoMark } from "@/components/Logo";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-nest-950 px-5 py-12">
      <div className="w-full max-w-[400px] border border-line bg-white p-8 rounded-xl">
        <Link href="/" aria-label={`${site.name}, home`} className="inline-flex items-center gap-2.5 rounded-lg font-display text-xl text-nest-900 hover:no-underline">
          <LogoMark className="h-10 w-10 text-nest-800" />
          {site.name}
        </Link>
        <h1 className="mb-6 mt-5 font-display text-3xl font-semibold">Sign in to write</h1>
        <LoginForm />
      </div>
    </main>
  );
}
