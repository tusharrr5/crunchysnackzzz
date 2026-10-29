import "server-only";
import { headers } from "next/headers";
import { createServiceClient } from "@/lib/supabase/admin";

/*
 * Login / password-reset throttling. Uses a Postgres-backed fixed window
 * (public.check_rate_limit, service role only) so limits hold across every
 * serverless instance. Falls back to an in-memory window if the secret key
 * isn't configured (fine for local development).
 */

const memory = new Map<string, { start: number; count: number }>();

function memoryLimit(key: string, max: number, windowSeconds: number) {
  const now = Date.now();
  const entry = memory.get(key);
  if (!entry || now - entry.start > windowSeconds * 1000) {
    memory.set(key, { start: now, count: 1 });
    return true;
  }
  entry.count += 1;
  return entry.count <= max;
}

export async function checkRateLimit(key: string, max: number, windowSeconds: number): Promise<boolean> {
  const service = createServiceClient();
  if (!service) return memoryLimit(key, max, windowSeconds);
  const { data, error } = await service.rpc("check_rate_limit", {
    p_key: key.slice(0, 200),
    p_max: max,
    p_window_seconds: windowSeconds,
  });
  if (error) {
    console.error("[rate-limit]", error.message);
    return memoryLimit(key, max, windowSeconds);
  }
  return data === true;
}

export async function clearRateLimit(key: string) {
  const service = createServiceClient();
  memory.delete(key);
  if (service) await service.rpc("clear_rate_limit", { p_key: key.slice(0, 200) });
}

export async function clientIp(): Promise<string> {
  const h = await headers();
  const forwarded = h.get("x-forwarded-for")?.split(",")[0]?.trim();
  return (forwarded || h.get("x-real-ip") || "unknown").slice(0, 64);
}
