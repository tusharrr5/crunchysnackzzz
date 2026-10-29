import "server-only";
import { createClient } from "@supabase/supabase-js";
import { SUPABASE_URL } from "@/lib/env";
import type { Database } from "./database.types";

/**
 * Privileged client using the Supabase secret / service-role key.
 * Server-only: importing this file from a Client Component fails the build.
 * Used only for login rate limiting — never for content queries.
 */
export function getServiceRoleKey(): string | undefined {
  return (process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY)?.trim() || undefined;
}

export function createServiceClient() {
  const key = getServiceRoleKey();
  if (!SUPABASE_URL || !key) return null;
  return createClient<Database>(SUPABASE_URL, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
