"use client";

import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";
import { useActionState, useId, useState } from "react";
import { changePassword, requestPasswordReset, resetPassword, type PasswordFormState } from "@/app/admin/actions";

const MIN = 10;
const field = "w-full rounded-lg border border-line bg-white px-3 py-3 text-base";
const submit =
  "min-h-12 w-full rounded-lg bg-nest-900 font-semibold text-ivory transition-colors hover:bg-nest-800 disabled:opacity-70";

function Message({ state }: { state: PasswordFormState }) {
  if (state?.error) return <p role="alert" className="m-0 text-sm font-semibold text-red-800">{state.error}</p>;
  if (state?.done)
    return (
      <p role="status" className="m-0 rounded-lg bg-cream px-3 py-2.5 text-sm font-medium text-nest-900">
        {state.done}
      </p>
    );
  return null;
}

/** A password box with a show/hide button. */
function PasswordField({ name, label, autoComplete, hint }: { name: string; label: string; autoComplete: string; hint?: string }) {
  const id = useId();
  const [show, setShow] = useState(false);
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">{label}</label>
      <div className="relative">
        <input
          id={id}
          name={name}
          type={show ? "text" : "password"}
          autoComplete={autoComplete}
          required
          minLength={name === "current" ? undefined : MIN}
          maxLength={200}
          aria-describedby={hint ? `${id}-hint` : undefined}
          className={`${field} pr-12`}
        />
        <button
          type="button"
          onClick={() => setShow((v) => !v)}
          aria-label={show ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
          aria-pressed={show}
          aria-controls={id}
          className="absolute inset-y-0 right-1 my-auto flex h-10 w-10 items-center justify-center rounded-lg text-muted transition-colors hover:bg-cream hover:text-ink"
        >
          {show ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
        </button>
      </div>
      {hint ? <p id={`${id}-hint`} className="mb-0 mt-1.5 text-xs text-muted">{hint}</p> : null}
    </div>
  );
}

/** "Forgot password?": asks for the email and sends a reset link. */
export function ForgotPasswordForm() {
  const [state, action, pending] = useActionState(requestPasswordReset, null);
  return (
    <form action={action} className="space-y-4">
      <div>
        <label htmlFor="email" className="mb-1.5 block text-sm font-semibold">Email</label>
        <input id="email" name="email" type="email" autoComplete="username" required className={field} />
      </div>
      <Message state={state} />
      <button type="submit" disabled={pending} className={submit}>
        {pending ? "Sending…" : "Email me a reset link"}
      </button>
      <p className="m-0 text-center text-sm">
        <Link href="/admin/login">Back to sign in</Link>
      </p>
    </form>
  );
}

/** The page a reset link opens: choose a new password. */
export function ResetPasswordForm({ token }: { token: string }) {
  const [state, action, pending] = useActionState(resetPassword, null);
  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="token" value={token} />
      <PasswordField name="password" label="New password" autoComplete="new-password" hint={`At least ${MIN} characters.`} />
      <PasswordField name="confirm" label="Type it again" autoComplete="new-password" />
      <Message state={state} />
      <button type="submit" disabled={pending} className={submit}>
        {pending ? "Saving…" : "Save new password"}
      </button>
    </form>
  );
}

/** Change password, for a signed-in admin. */
export function ChangePasswordForm() {
  const [state, action, pending] = useActionState(changePassword, null);
  return (
    <form action={action} key={state?.done ? "done" : "form"} className="max-w-[420px] space-y-4">
      <PasswordField name="current" label="Current password" autoComplete="current-password" />
      <PasswordField name="password" label="New password" autoComplete="new-password" hint={`At least ${MIN} characters.`} />
      <PasswordField name="confirm" label="Type the new password again" autoComplete="new-password" />
      <Message state={state} />
      <button type="submit" disabled={pending} className={`${submit} sm:w-auto sm:px-6`}>
        {pending ? "Saving…" : "Change password"}
      </button>
    </form>
  );
}
