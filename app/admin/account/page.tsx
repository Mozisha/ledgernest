import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminBar } from "@/components/admin/AdminBar";
import { ChangePasswordForm } from "@/components/admin/PasswordForms";
import { requireAdmin } from "@/lib/server/auth";

export const metadata: Metadata = { title: "Account" };

export default function AccountPage() {
  return (
    <Suspense>
      <Account />
    </Suspense>
  );
}

async function Account() {
  const admin = await requireAdmin();
  return (
    <>
      <AdminBar email={admin.email} />
      <main className="mx-auto max-w-[1040px] px-5 py-8 font-sans md:px-8">
        <h1 className="m-0 font-display text-4xl font-semibold">Account</h1>
        <p className="mb-8 mt-2 text-muted">
          Signed in as <strong className="text-ink">{admin.email}</strong>. Changing your password signs you out on every
          other device.
        </p>
        <h2 className="mb-4 mt-0 font-display text-2xl font-semibold">Change password</h2>
        <ChangePasswordForm />
      </main>
    </>
  );
}
