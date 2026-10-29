"use server";

import { redirect } from "next/navigation";
import { checkRateLimit, clearRateLimit, clientIp } from "@/lib/auth/rate-limit";
import { isSupabaseConfigured, SITE_URL } from "@/lib/env";
import { createServerSupabase } from "@/lib/supabase/server";
import { emailSchema, loginSchema, newPasswordSchema } from "@/lib/validation/admin";

export interface FormState {
  error?: string;
  message?: string;
}

const GENERIC_LOGIN_ERROR = "Invalid email or password.";
const WINDOW = 15 * 60;

function safeNext(next: string | undefined): string {
  return next && next.startsWith("/admin") && !next.startsWith("//") && !next.includes("\\") ? next : "/admin";
}

export async function signIn(_prev: FormState, formData: FormData): Promise<FormState> {
  if (!isSupabaseConfigured()) return { error: "Supabase is not configured yet. See the README." };

  const parsed = loginSchema.safeParse({
    email: String(formData.get("email") ?? "").trim().toLowerCase(),
    password: String(formData.get("password") ?? ""),
    next: String(formData.get("next") ?? "") || undefined,
  });
  if (!parsed.success) return { error: GENERIC_LOGIN_ERROR };
  const { email, password, next } = parsed.data;

  const ip = await clientIp();
  const [ipOk, emailOk] = await Promise.all([
    checkRateLimit(`login:ip:${ip}`, 20, WINDOW),
    checkRateLimit(`login:email:${email}`, 5, WINDOW),
  ]);
  if (!ipOk || !emailOk) return { error: "Too many sign-in attempts. Please wait 15 minutes and try again." };

  const supabase = await createServerSupabase();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    // Server log only (never shown to the visitor): the real reason, e.g.
    // invalid_credentials, email_not_confirmed or email_provider_disabled.
    console.warn(`[admin login] rejected: ${error.code ?? error.message}`);
    return { error: GENERIC_LOGIN_ERROR };
  }

  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (isAdmin !== true) {
    console.warn("[admin login] rejected: account is not in public.admins");
    await supabase.auth.signOut();
    return { error: GENERIC_LOGIN_ERROR };
  }

  await clearRateLimit(`login:email:${email}`);
  redirect(safeNext(next));
}

export async function signOut() {
  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabase();
    await supabase.auth.signOut();
  }
  redirect("/admin/login");
}

export async function requestPasswordReset(_prev: FormState, formData: FormData): Promise<FormState> {
  if (!isSupabaseConfigured()) return { error: "Supabase is not configured yet." };
  const done: FormState = { message: "If that email belongs to an admin, a reset link is on its way. Check your inbox." };

  const parsed = emailSchema.safeParse({ email: String(formData.get("email") ?? "").trim().toLowerCase() });
  if (!parsed.success) return { error: "Enter a valid email address." };

  const ip = await clientIp();
  if (!(await checkRateLimit(`reset:ip:${ip}`, 5, 60 * 60))) {
    return { error: "Too many requests. Please try again in an hour." };
  }

  const supabase = await createServerSupabase();
  await supabase.auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${SITE_URL}/admin/auth/confirm?next=/admin/reset-password`,
  });
  // Same response whether or not the account exists (no user enumeration).
  return done;
}

export async function updatePassword(_prev: FormState, formData: FormData): Promise<FormState> {
  if (!isSupabaseConfigured()) return { error: "Supabase is not configured yet." };
  const parsed = newPasswordSchema.safeParse({
    password: String(formData.get("password") ?? ""),
    confirm: String(formData.get("confirm") ?? ""),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check your new password." };

  const supabase = await createServerSupabase();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Your reset link has expired. Please request a new one." };

  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return { error: "Couldn't update the password. Try a different one." };
  redirect("/admin");
}
