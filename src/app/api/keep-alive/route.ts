import { timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { isSupabaseConfigured } from "@/lib/env";
import { createPublicClient } from "@/lib/supabase/public";

/**
 * Daily keep-alive, called by the Vercel cron in vercel.json. Supabase pauses
 * free projects after about a week of inactivity, which would take the menu
 * offline; one tiny read a day keeps the project awake.
 *
 * Vercel sends `Authorization: Bearer $CRON_SECRET`; anything else is refused.
 */
function authorised(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const given = Buffer.from(request.headers.get("authorization") ?? "");
  const expected = Buffer.from(`Bearer ${secret}`);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

export async function GET(request: NextRequest) {
  if (!authorised(request)) {
    return NextResponse.json({ ok: false, error: "unauthorised" }, { status: 401, headers: { "Cache-Control": "no-store" } });
  }
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ ok: false, error: "supabase not configured" }, { status: 500 });
  }

  const { error } = await createPublicClient().from("categories").select("id").limit(1);
  if (error) {
    console.error("keep-alive: Supabase query failed", error.message);
    return NextResponse.json({ ok: false, error: "query failed" }, { status: 502, headers: { "Cache-Control": "no-store" } });
  }
  return NextResponse.json({ ok: true, at: new Date().toISOString() }, { headers: { "Cache-Control": "no-store" } });
}
