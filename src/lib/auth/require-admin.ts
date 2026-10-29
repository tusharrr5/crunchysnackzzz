import "server-only";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { isSupabaseConfigured } from "@/lib/env";
import { createServerSupabase } from "@/lib/supabase/server";

export class AdminAuthError extends Error {
  constructor(message = "Your session has expired. Please sign in again.") {
    super(message);
    this.name = "AdminAuthError";
  }
}

/**
 * Re-verifies the caller on every server action / route handler / admin page.
 * Uses getUser() (validated by the Supabase Auth server, not just the cookie)
 * and the is_admin() database function. Never trust the proxy alone.
 */
export async function requireAdmin() {
  // Always request-time: admin output must never be prerendered or cached.
  await connection();
  if (!isSupabaseConfigured()) throw new AdminAuthError("Supabase is not configured yet.");
  const supabase = await createServerSupabase();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error || !user) throw new AdminAuthError();
  const { data: isAdmin, error: adminError } = await supabase.rpc("is_admin");
  if (adminError || isAdmin !== true) throw new AdminAuthError("You don't have access to the admin portal.");
  return { supabase, user };
}

/** For admin pages: same check, but redirects to the login page instead of throwing. */
export async function requireAdminPage() {
  try {
    return await requireAdmin();
  } catch (error) {
    if (error instanceof AdminAuthError) redirect("/admin/login");
    throw error;
  }
}

export type ActionResult<T = undefined> =
  | { ok: true; message?: string; data?: T }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

type AdminContext = Awaited<ReturnType<typeof requireAdmin>>;

/** Wraps a server action: admin check + friendly errors (no stack traces leak to the browser). */
export async function withAdmin<T>(fn: (ctx: AdminContext) => Promise<ActionResult<T>>): Promise<ActionResult<T>> {
  try {
    const ctx = await requireAdmin();
    return await fn(ctx);
  } catch (error) {
    if (error instanceof AdminAuthError) return { ok: false, error: error.message };
    // Let Next.js redirects / notFound propagate.
    if (error && typeof error === "object" && "digest" in error) throw error;
    console.error("[admin action]", error);
    return { ok: false, error: "Something went wrong. Please try again." };
  }
}
