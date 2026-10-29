/**
 * Grants admin access to an existing Supabase Auth user.
 *
 *   npm run make-admin -- owner@example.com
 *
 * Create the user first in Supabase → Authentication → Users → "Add user".
 */
import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";

config({ path: [".env.local", ".env"] });

async function main() {
  const email = process.argv[2]?.trim().toLowerCase();
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!email || !email.includes("@")) throw new Error("Usage: npm run make-admin -- you@example.com");
  if (!url || !key) throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SECRET_KEY in .env.local");

  const supabase = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });

  let userId: string | undefined;
  for (let page = 1; page <= 20 && !userId; page++) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage: 200 });
    if (error) throw error;
    userId = data.users.find((u) => u.email?.toLowerCase() === email)?.id;
    if (data.users.length < 200) break;
  }
  if (!userId) throw new Error(`No Supabase Auth user found for ${email}. Create it in Authentication → Users first.`);

  const { error } = await supabase.from("admins").upsert({ user_id: userId }, { onConflict: "user_id" });
  if (error) throw error;
  console.log(`✓ ${email} is now an admin.`);
}

main().catch((error) => {
  console.error("✗", error instanceof Error ? error.message : error);
  process.exit(1);
});
