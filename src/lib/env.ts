/**
 * Environment helpers. Only NEXT_PUBLIC_* values are safe for the browser.
 * The Supabase secret / service-role key is read in src/lib/supabase/admin.ts,
 * which is marked server-only.
 */

function clean(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

function resolveSiteUrl(): string {
  const explicit = clean(process.env.NEXT_PUBLIC_SITE_URL);
  if (explicit) return explicit.replace(/\/+$/, "");
  const vercelProd = clean(process.env.VERCEL_PROJECT_PRODUCTION_URL);
  if (vercelProd) return `https://${vercelProd}`;
  return "http://localhost:3000";
}

/** Canonical origin of the public website, without a trailing slash. */
export const SITE_URL = resolveSiteUrl();

export const SUPABASE_URL = clean(process.env.NEXT_PUBLIC_SUPABASE_URL);

/** Publishable (new) or anon (legacy) key — safe to expose, RLS protects data. */
export const SUPABASE_PUBLIC_KEY =
  clean(process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) ?? clean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

export const STORAGE_BUCKET = "product-images";

export function isSupabaseConfigured(): boolean {
  return Boolean(SUPABASE_URL && SUPABASE_PUBLIC_KEY);
}

/** Preview deployments on Vercel must never be indexed. */
export const IS_PREVIEW_DEPLOYMENT = process.env.VERCEL_ENV === "preview";
