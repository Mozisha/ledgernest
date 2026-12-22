import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AuthCard } from "@/components/admin/AuthCard";
import { ResetPasswordForm } from "@/components/admin/PasswordForms";
import { resetTokenValid } from "@/lib/server/auth";

export const metadata: Metadata = { title: "Choose a new password", referrer: "no-referrer" };

export default function ResetPasswordPage({ searchParams }: PageProps<"/admin/reset">) {
  return (
    <AuthCard title="Choose a new password">
      <Suspense fallback={<p className="m-0 text-sm text-muted">Checking your link…</p>}>
        <Reset searchParams={searchParams} />
      </Suspense>
    </AuthCard>
  );
}

async function Reset({ searchParams }: { searchParams: PageProps<"/admin/reset">["searchParams"] }) {
  const raw = (await searchParams).token;
  const token = typeof raw === "string" ? raw : "";
  const valid = await resetTokenValid(token).catch(() => false);
  if (!valid) {
    return (
      <div className="space-y-4 text-sm">
        <p role="alert" className="m-0 font-semibold text-red-800">
          This reset link has expired or has already been used.
        </p>
        <p className="m-0">
          <Link href="/admin/forgot">Ask for a new link</Link> or <Link href="/admin/login">go back to sign in</Link>.
        </p>
      </div>
    );
  }
  return <ResetPasswordForm token={token} />;
}
