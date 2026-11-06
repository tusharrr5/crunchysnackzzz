/**
 * Backs up everything the site needs from Supabase into one folder (and a zip).
 *
 *   npm run backup
 *
 * What's saved, in backups/<date-time>/:
 *   data/<table>.json   every row of the content tables (products, prices, photos'
 *                       records, categories, FAQs, settings, redirects, admin link)
 *   storage/…           every file in the product-images bucket (the photos)
 *   manifest.json       counts and sizes, used by the restore script to check it
 *
 * The database structure itself lives in supabase/migrations (in git), so data +
 * photos is a complete backup. The Supabase Free plan has no automatic backups:
 * run this once a month (and before big edits) and keep the zip in Google Drive.
 * Never prints keys. Read-only: it changes nothing in Supabase.
 */
import { config } from "dotenv";
import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { createClient } from "@supabase/supabase-js";
import { BACKUP_TABLES, BUCKET } from "./lib/backup-config";

config({ path: [".env.local", ".env"] });

const PAGE = 1000;

const ROOT = join(__dirname, "..");
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !serviceKey) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SECRET_KEY / SUPABASE_SERVICE_ROLE_KEY in .env.local");
  process.exit(1);
}
const supabase = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });

async function allRows(table: string, key: string) {
  const rows: Record<string, unknown>[] = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabase.from(table).select("*").order(key).range(from, from + PAGE - 1);
    if (error) throw new Error(`Reading ${table}: ${error.message}`);
    rows.push(...(data ?? []));
    if (!data || data.length < PAGE) return rows;
  }
}

/** Every file path in the bucket (folders are listed with id === null). */
async function allFiles(prefix = ""): Promise<string[]> {
  const files: string[] = [];
  for (let offset = 0; ; offset += PAGE) {
    const { data, error } = await supabase.storage.from(BUCKET).list(prefix, { limit: PAGE, offset, sortBy: { column: "name", order: "asc" } });
    if (error) throw new Error(`Listing ${prefix || "/"}: ${error.message}`);
    for (const item of data ?? []) {
      const path = prefix ? `${prefix}/${item.name}` : item.name;
      if (item.id === null) files.push(...(await allFiles(path)));
      else files.push(path);
    }
    if (!data || data.length < PAGE) return files;
  }
}

function stamp(d = new Date()) {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}_${p(d.getHours())}${p(d.getMinutes())}`;
}

async function main() {
  const dir = join(ROOT, "backups", stamp());
  mkdirSync(join(dir, "data"), { recursive: true });
  console.log(`Backing up ${new URL(url!).host} → ${relative(ROOT, dir)}`);

  const counts: Record<string, number> = {};
  for (const t of BACKUP_TABLES) {
    const rows = await allRows(t.name, t.key);
    writeFileSync(join(dir, "data", `${t.name}.json`), JSON.stringify(rows, null, 2));
    counts[t.name] = rows.length;
    console.log(`  ✓ ${t.name}: ${rows.length} rows`);
  }

  const paths = await allFiles();
  let bytes = 0;
  for (const [i, path] of paths.entries()) {
    const { data, error } = await supabase.storage.from(BUCKET).download(path);
    if (error || !data) throw new Error(`Downloading ${path}: ${error?.message ?? "no data"}`);
    const buf = Buffer.from(await data.arrayBuffer());
    const out = join(dir, "storage", BUCKET, path);
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, buf);
    bytes += buf.length;
    if ((i + 1) % 10 === 0 || i === paths.length - 1) console.log(`  ✓ photos: ${i + 1}/${paths.length}`);
  }

  writeFileSync(
    join(dir, "manifest.json"),
    JSON.stringify(
      {
        createdAt: new Date().toISOString(),
        project: new URL(url!).host,
        tables: counts,
        storage: { bucket: BUCKET, files: paths.length, bytes },
        note: "Restore with: npm run restore:backup -- <this folder>  (dry run first; add --apply to write)",
      },
      null,
      2,
    ),
  );

  // macOS (and most Linux) ship a zip tool; the zip is the file to keep in Google Drive.
  const zip = `${dir}.zip`;
  const zipped =
    process.platform === "darwin"
      ? spawnSync("ditto", ["-c", "-k", "--keepParent", dir, zip]).status === 0
      : spawnSync("zip", ["-rq", zip, relative(join(ROOT, "backups"), dir)], { cwd: join(ROOT, "backups") }).status === 0;

  console.log(`\n✓ Backup complete: ${Object.values(counts).reduce((a, b) => a + b, 0)} rows, ${paths.length} photos (${(bytes / 1024 / 1024).toFixed(1)} MB)`);
  console.log(zipped ? `  Upload this file to Google Drive: ${relative(ROOT, zip)}` : `  Zip the folder ${relative(ROOT, dir)} and upload it to Google Drive.`);
}

main().catch((error) => {
  console.error(`\n✗ Backup failed: ${error instanceof Error ? error.message : error}`);
  process.exit(1);
});
