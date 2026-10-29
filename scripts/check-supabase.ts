/**
 * Verifies the Supabase setup end to end.
 *
 *   npm run check:supabase
 *
 * Checks: env vars, public read access, that visitors can't write, the storage
 * bucket, the rate limiter, that an admin exists and that the catalogue is seeded.
 * Never prints keys.
 */
import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";

config({ path: [".env.local", ".env"] });

const results: { ok: boolean; label: string; hint?: string }[] = [];
const pass = (label: string) => results.push({ ok: true, label });
const fail = (label: string, hint?: string) => results.push({ ok: false, label, hint });

async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const publicKey = (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)?.trim();
  const secretKey = (process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY)?.trim();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();

  if (url && /^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/.test(url)) pass("NEXT_PUBLIC_SUPABASE_URL looks right");
  else fail("NEXT_PUBLIC_SUPABASE_URL", "Expected https://<project-ref>.supabase.co");
  if (publicKey) pass("Publishable / anon key is set");
  else fail("Publishable / anon key missing");
  if (secretKey) pass("Secret / service-role key is set (server only)");
  else fail("Secret key missing", "Needed for seeding and login rate limiting");
  if (siteUrl) pass(`NEXT_PUBLIC_SITE_URL = ${siteUrl}`);
  else fail("NEXT_PUBLIC_SITE_URL missing");
  if (!url || !publicKey) return;

  const anon = createClient(url, publicKey, { auth: { persistSession: false } });
  const settings = await anon.from("site_settings").select("whatsapp_number").eq("id", 1).maybeSingle();
  if (settings.error) {
    fail("Database tables", `Run supabase/setup.sql in the SQL Editor (${settings.error.message})`);
    return;
  }
  pass("Tables exist and visitors can read site settings");

  const write = await anon.from("faqs").insert({ question: "RLS check question", answer: "Should be rejected" });
  if (write.error) pass("Visitors cannot write (Row Level Security is on)");
  else fail("SECURITY: anonymous insert succeeded", "Re-run setup.sql");

  if (!secretKey) return;
  const service = createClient(url, secretKey, { auth: { persistSession: false } });

  const bucket = await service.storage.getBucket("product-images");
  if (bucket.error) fail("Storage bucket product-images", bucket.error.message);
  else if (!bucket.data.public) fail("Storage bucket is not public");
  else pass(`Storage bucket ready (public, ${Math.round((bucket.data.file_size_limit ?? 0) / 1048576)} MB limit)`);

  const limiter = await service.rpc("check_rate_limit", { p_key: "setup-check", p_max: 100, p_window_seconds: 60 });
  if (limiter.error) fail("Login rate limiter", limiter.error.message);
  else {
    pass("Login rate limiter works");
    await service.rpc("clear_rate_limit", { p_key: "setup-check" });
  }

  const admins = await service.from("admins").select("user_id", { count: "exact", head: true });
  if (admins.error) fail("Admins table", admins.error.message);
  else if (!admins.count) fail("No admin yet", "Create a user in Authentication → Users, then: npm run make-admin -- you@example.com");
  else pass(`${admins.count} admin account(s)`);

  const [cats, prods, imgs, faqs] = await Promise.all([
    service.from("categories").select("id", { count: "exact", head: true }),
    service.from("products").select("id", { count: "exact", head: true }),
    service.from("product_images").select("id", { count: "exact", head: true }),
    service.from("faqs").select("id", { count: "exact", head: true }),
  ]);
  if (prods.count) pass(`Seeded: ${cats.count} categories, ${prods.count} products, ${imgs.count} images, ${faqs.count} FAQs`);
  else fail("Catalogue not seeded yet", "Run: npm run seed");
}

main()
  .catch((error) => fail("Unexpected error", error instanceof Error ? error.message : String(error)))
  .finally(() => {
    for (const r of results) console.log(`${r.ok ? "✓" : "✗"} ${r.label}${r.hint ? `\n    → ${r.hint}` : ""}`);
    const failed = results.filter((r) => !r.ok).length;
    console.log(failed ? `\n${failed} item(s) need attention.` : "\nAll good — Supabase is fully set up.");
    process.exit(failed ? 1 : 0);
  });
