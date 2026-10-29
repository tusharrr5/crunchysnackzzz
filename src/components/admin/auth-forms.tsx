"use client";

import Link from "next/link";
import { useActionState } from "react";
import { requestPasswordReset, signIn, updatePassword, type FormState } from "@/app/admin/_actions/auth";
import { AdminButton, inputClass } from "./ui";

function Message({ state }: { state: FormState }) {
  if (state.error)
    return (
      <p role="alert" className="rounded-xl bg-pink-soft px-4 py-3 text-sm font-semibold text-ink">
        {state.error}
      </p>
    );
  if (state.message)
    return (
      <p role="status" className="rounded-xl bg-teal-soft px-4 py-3 text-sm font-semibold text-ink">
        {state.message}
      </p>
    );
  return null;
}

export function LoginForm({ next, notice }: { next?: string; notice?: string }) {
  const [state, action, pending] = useActionState(signIn, notice ? { error: notice } : {});
  return (
    <form action={action} className="grid gap-4" noValidate>
      <Message state={state} />
      <input type="hidden" name="next" value={next ?? ""} />
      <div>
        <label htmlFor="email" className="mb-1.5 block text-sm font-bold">
          Email
        </label>
        <input id="email" name="email" type="email" autoComplete="username" required className={`${inputClass} min-h-12`} />
      </div>
      <div>
        <div className="mb-1.5 flex items-baseline justify-between">
          <label htmlFor="password" className="text-sm font-bold">
            Password
          </label>
          <Link href="/admin/forgot-password" className="inline-flex min-h-11 items-center text-sm font-semibold text-pink-ink underline-offset-4 hover:underline">
            Forgot password?
          </Link>
        </div>
        <input id="password" name="password" type="password" autoComplete="current-password" required className={`${inputClass} min-h-12`} />
      </div>
      <AdminButton type="submit" loading={pending} className="min-h-12 text-base">
        Sign in
      </AdminButton>
    </form>
  );
}

export function ForgotPasswordForm() {
  const [state, action, pending] = useActionState(requestPasswordReset, {});
  return (
    <form action={action} className="grid gap-4" noValidate>
      <Message state={state} />
      <div>
        <label htmlFor="email" className="mb-1.5 block text-sm font-bold">
          Admin email
        </label>
        <input id="email" name="email" type="email" autoComplete="email" required className={`${inputClass} min-h-12`} />
      </div>
      <AdminButton type="submit" loading={pending} className="min-h-12 text-base">
        Send reset link
      </AdminButton>
      <Link href="/admin/login" className="inline-flex min-h-11 items-center justify-center text-sm font-semibold underline-offset-4 hover:underline">
        ← Back to sign in
      </Link>
    </form>
  );
}

export function ResetPasswordForm() {
  const [state, action, pending] = useActionState(updatePassword, {});
  return (
    <form action={action} className="grid gap-4" noValidate>
      <Message state={state} />
      <div>
        <label htmlFor="password" className="mb-1.5 block text-sm font-bold">
          New password
        </label>
        <input id="password" name="password" type="password" autoComplete="new-password" minLength={10} required className={`${inputClass} min-h-12`} />
        <p className="mt-1 text-xs text-muted">At least 10 characters. A passphrase is easiest to remember.</p>
      </div>
      <div>
        <label htmlFor="confirm" className="mb-1.5 block text-sm font-bold">
          Confirm new password
        </label>
        <input id="confirm" name="confirm" type="password" autoComplete="new-password" required className={`${inputClass} min-h-12`} />
      </div>
      <AdminButton type="submit" loading={pending} className="min-h-12 text-base">
        Update password
      </AdminButton>
    </form>
  );
}
