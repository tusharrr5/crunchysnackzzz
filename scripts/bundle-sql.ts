/**
 * Combines supabase/migrations/*.sql into supabase/setup.sql so the whole
 * database can be set up with one paste in the Supabase SQL Editor.
 *
 *   npm run db:bundle
 */
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const dir = join(__dirname, "..", "supabase", "migrations");
const header = `-- =============================================================================
-- Crunchy Snackzzz — complete database setup (all migrations in one file)
-- Paste this whole file into Supabase → SQL Editor → New query → Run.
-- Safe to run more than once. Generated from supabase/migrations/*.sql
-- (regenerate with: npm run db:bundle)
-- =============================================================================

`;
const body = readdirSync(dir)
  .filter((f) => f.endsWith(".sql"))
  .sort()
  .map((f) => `\n-- >>> ${f}\n\n${readFileSync(join(dir, f), "utf8")}`)
  .join("");
writeFileSync(join(dir, "..", "setup.sql"), header + body);
console.log("✓ supabase/setup.sql updated");
