/**
 * Puts a backup made by `npm run backup` back into Supabase.
 *
 *   npm run restore:backup -- backups/2026-11-07_1530            # dry run: shows what would change
 *   npm run restore:backup -- backups/2026-11-07_1530 --apply    # writes (asks you to type RESTORE)
 *
 * Unzip the backup first if it came from Google Drive. Restoring:
 *  - upserts every backed-up row (adds missing ones, overwrites changed ones with
 *    the backed-up version), parents first so links stay valid;
 *  - uploads backed-up photos that are missing from storage (never overwrites);
 *  - never deletes anything that was added after the backup.
 * Admin access is only restored if that login still exists (otherwise use
 * `npm run make-admin`). Run `npm run backup` first so you can undo a restore.
 */
import { config } from "dotenv";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { extname, join, relative, resolve } from "node:path";
import { createInterface } from "node:readline/promises";
import { createClient } from "@supabase/supabase-js";
import { BACKUP_TABLES, BUCKET } from "./lib/backup-config";

config({ path: [".env.local", ".env"] });

const args = process.argv.slice(2);
const apply = args.includes("--apply");
const folder = args.find((a) => !a.startsWith("--"));
if (!folder) {
  console.error("Usage: npm run restore:backup -- backups/<date-time> [--apply]");
  process.exit(1);
}
const dir = resolve(folder);
if (!existsSync(join(dir, "manifest.json"))) {
  console.error(`No manifest.json in ${dir}. Point at an unzipped backup folder.`);
  process.exit(1);
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !serviceKey) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SECRET_KEY / SUPABASE_SERVICE_ROLE_KEY in .env.local");
  process.exit(1);
}
const supabase = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });

const CONTENT_TYPES: Record<string, string> = { ".webp": "image/webp", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png" };

function localFiles(base: string, sub = ""): string[] {
  const here = join(base, sub);
  if (!existsSync(here)) return [];
  return readdirSync(here).flatMap((name) => {
    const rel = sub ? `${sub}/${name}` : name;
    return statSync(join(base, rel)).isDirectory() ? localFiles(base, rel) : [rel];
  });
}

async function existingKeys(table: string, key: string) {
  const keys = new Set<string>();
  for (let from = 0; ; from += 1000) {
    const { data, error } = await supabase.from(table).select(key).range(from, from + 999);
    if (error) throw new Error(`Reading ${table}: ${error.message}`);
    for (const row of (data ?? []) as unknown as Record<string, unknown>[]) keys.add(String(row[key]));
    if (!data || data.length < 1000) return keys;
  }
}

async function storageExists(path: string) {
  const slash = path.lastIndexOf("/");
  const { data } = await supabase.storage.from(BUCKET).list(slash === -1 ? "" : path.slice(0, slash), { search: path.slice(slash + 1), limit: 100 });
  return (data ?? []).some((f) => f.name === path.slice(slash + 1));
}

async function main() {
  const manifest = JSON.parse(readFileSync(join(dir, "manifest.json"), "utf8"));
  const target = new URL(url!).host;
  console.log(`${apply ? "RESTORING" : "Dry run"}: ${relative(process.cwd(), dir)} (made ${manifest.createdAt} from ${manifest.project}) → ${target}`);
  if (manifest.project !== target) console.log(`  ⚠ This backup came from a different project (${manifest.project}).`);

  const plan: { table: string; key: string; rows: Record<string, unknown>[]; add: number; update: number }[] = [];
  for (const t of BACKUP_TABLES) {
    const file = join(dir, "data", `${t.name}.json`);
    if (!existsSync(file)) continue;
    const rows = JSON.parse(readFileSync(file, "utf8")) as Record<string, unknown>[];
    const have = await existingKeys(t.name, t.key);
    const add = rows.filter((r) => !have.has(String(r[t.key]))).length;
    plan.push({ table: t.name, key: t.key, rows, add, update: rows.length - add });
    console.log(`  ${t.name}: ${rows.length} in backup → ${add} to add, ${rows.length - add} to overwrite with the backed-up version`);
  }

  const files = localFiles(join(dir, "storage", BUCKET));
  const missing: string[] = [];
  for (const f of files) if (!(await storageExists(f))) missing.push(f);
  console.log(`  photos: ${files.length} in backup → ${missing.length} missing from storage, will be uploaded`);

  if (!apply) {
    console.log("\nNothing was changed. Add --apply to restore.");
    return;
  }

  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const answer = await rl.question('\nThis overwrites current content with the backup. Type RESTORE to continue: ');
  rl.close();
  if (answer.trim() !== "RESTORE") {
    console.log("Cancelled. Nothing was changed.");
    return;
  }

  for (const p of plan) {
    let rows = p.rows;
    if (p.table === "admins") {
      // Only re-link admins whose login still exists.
      const { data } = await supabase.auth.admin.listUsers({ perPage: 1000 });
      const ids = new Set((data?.users ?? []).map((u) => u.id));
      const skipped = rows.filter((r) => !ids.has(String(r.user_id))).length;
      rows = rows.filter((r) => ids.has(String(r.user_id)));
      if (skipped) console.log(`  ⚠ admins: ${skipped} login(s) no longer exist — use npm run make-admin`);
    }
    for (let i = 0; i < rows.length; i += 500) {
      const { error } = await supabase.from(p.table).upsert(rows.slice(i, i + 500), { onConflict: p.key });
      if (error) throw new Error(`Restoring ${p.table}: ${error.message}`);
    }
    console.log(`  ✓ ${p.table}: ${rows.length} rows`);
  }
  for (const f of missing) {
    const body = readFileSync(join(dir, "storage", BUCKET, f));
    const { error } = await supabase.storage.from(BUCKET).upload(f, body, { contentType: CONTENT_TYPES[extname(f).toLowerCase()] ?? "application/octet-stream", upsert: false });
    if (error) throw new Error(`Uploading ${f}: ${error.message}`);
  }
  console.log(`  ✓ photos: ${missing.length} uploaded`);
  console.log("\n✓ Restore complete. Redeploy (or wait up to an hour) for the website to show it.");
}

main().catch((error) => {
  console.error(`\n✗ Restore failed: ${error instanceof Error ? error.message : error}`);
  process.exit(1);
});
