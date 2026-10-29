/**
 * Seeds Supabase with the starter catalogue.
 *
 *   npm run seed                     # add anything missing (safe to re-run)
 *   npm run seed -- --force          # also overwrite product/category text, SEO and image alt text
 *   npm run seed -- --replace-photos # swap seed-uploaded photos for the files now in seed-images/
 *   npm run seed -- --prices         # replace every product's pack sizes and prices with catalog.ts
 *
 * --replace-photos only replaces images that this script uploaded earlier; photos
 * added in the admin portal are never touched.
 *
 * Images: for every product, photos named seed-images/<slug>.jpg|jpeg|png|webp
 * (and <slug>-2.jpg, <slug>-3.jpg …) are converted to WebP and uploaded to the
 * "product-images" bucket. Products without photos get the branded placeholder
 * from public/placeholders/. Prices, ingredients and shelf life stay empty so
 * they can be filled in from the admin portal.
 *
 * Requires NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SECRET_KEY (or
 * SUPABASE_SERVICE_ROLE_KEY) in .env.local. Never expose that key to the browser.
 */
import { config } from "dotenv";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { createClient } from "@supabase/supabase-js";
import sharp from "sharp";
import { BRAND, CATEGORIES, FAQS, PRODUCTS } from "../src/content/catalog";
import { defaultProductDescription, defaultProductTitle } from "../src/lib/seo-defaults";

config({ path: [".env.local", ".env"] });

const ROOT = join(__dirname, "..");
const BUCKET = "product-images";
const force = process.argv.includes("--force");
const replacePhotos = process.argv.includes("--replace-photos");
const syncPrices = process.argv.includes("--prices");
// New file names on every replacement, so browsers and the CDN never show a cached old photo.
const VERSION = Date.now().toString(36);

/** Files this script uploaded (with or without a version suffix) — the only ones it may replace. */
const seededProductPath = (slug: string) =>
  new RegExp(`^products/${slug}/${slug}-crunchy-snackzzz-katni(-[a-z0-9]+)?-\\d+\\.webp$`);
const seededCategoryPath = (slug: string) =>
  new RegExp(`^categories/${slug}-crunchy-snackzzz-katni(-[a-z0-9]+)?\\.webp$`);

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !serviceKey) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SECRET_KEY / SUPABASE_SERVICE_ROLE_KEY in .env.local");
  process.exit(1);
}

const supabase = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });

function findSeedPhotos(slug: string): string[] {
  const found: string[] = [];
  for (let n = 1; n <= 8; n++) {
    const base = n === 1 ? slug : `${slug}-${n}`;
    const file = ["jpg", "jpeg", "png", "webp"].map((ext) => join(ROOT, "seed-images", `${base}.${ext}`)).find(existsSync);
    if (file) found.push(file);
    else if (n > 1) break;
  }
  return found;
}

async function uploadWebp(input: Buffer, path: string) {
  const image = sharp(input).rotate().resize(1600, 1600, { fit: "inside", withoutEnlargement: true });
  const { data, info } = await image.webp({ quality: 82 }).toBuffer({ resolveWithObject: true });
  const { error } = await supabase.storage.from(BUCKET).upload(path, data, { contentType: "image/webp", upsert: true });
  if (error) throw new Error(`Upload failed for ${path}: ${error.message}`);
  const { data: pub } = supabase.storage.from(BUCKET).getPublicUrl(path);
  return { url: pub.publicUrl, width: info.width, height: info.height };
}

async function seedCategories() {
  const ids = new Map<string, string>();
  for (const [index, c] of CATEGORIES.entries()) {
    const { data: existing } = await supabase.from("categories").select("id, image_url").eq("slug", c.slug).maybeSingle();
    let id = existing?.id as string | undefined;

    if (!id) {
      const { data, error } = await supabase
        .from("categories")
        .insert({
          name: c.name,
          slug: c.slug,
          intro: c.intro,
          meta_title: c.metaTitle,
          meta_description: c.metaDescription,
          image_alt: c.imageAlt,
          sort_order: index + 1,
        })
        .select("id")
        .single();
      if (error) throw new Error(`Category ${c.slug}: ${error.message}`);
      id = data.id as string;
      console.log(`  + category ${c.name}`);
    } else if (force) {
      await supabase
        .from("categories")
        .update({ intro: c.intro, meta_title: c.metaTitle, meta_description: c.metaDescription, image_alt: c.imageAlt })
        .eq("id", id);
      console.log(`  ~ category ${c.name} (updated)`);
    }

    const photo = ["jpg", "jpeg", "png", "webp"]
      .map((ext) => join(ROOT, "seed-images", `category-${c.slug}.${ext}`))
      .find(existsSync);
    const marker = `/object/public/${BUCKET}/`;
    const oldPath = existing?.image_url?.includes(marker) ? existing.image_url.split(marker)[1] : null;
    const replaceable = !existing?.image_url || (replacePhotos && photo && oldPath && seededCategoryPath(c.slug).test(oldPath));
    if (replaceable) {
      const source = photo ?? join(ROOT, "public", "placeholders", `category-${c.slug}.webp`);
      const path = replacePhotos
        ? `categories/${c.slug}-crunchy-snackzzz-katni-${VERSION}.webp`
        : `categories/${c.slug}-crunchy-snackzzz-katni.webp`;
      const uploaded = await uploadWebp(readFileSync(source), path);
      await supabase.from("categories").update({ image_url: uploaded.url, image_alt: c.imageAlt }).eq("id", id);
      if (oldPath && oldPath !== path) await supabase.storage.from(BUCKET).remove([oldPath]);
      if (existing?.image_url) console.log(`  ↻ category ${c.name} photo replaced`);
    }
    ids.set(c.slug, id);
  }
  return ids;
}

function variantRows(productId: string, variants: (typeof PRODUCTS)[number]["variants"]) {
  return variants.map((v, i) => ({ product_id: productId, weight_label: v.label, price: v.price, sort_order: i }));
}

async function seedProducts(categoryIds: Map<string, string>) {
  for (const [index, p] of PRODUCTS.entries()) {
    const categoryId = categoryIds.get(p.category)!;
    const category = CATEGORIES.find((c) => c.slug === p.category)!;
    const seo = {
      meta_title: defaultProductTitle(p.name),
      meta_description: defaultProductDescription({
        name: p.name,
        tagline: p.tagline,
        categorySlug: p.category,
        categoryName: category.name,
      }),
    };

    const { data: existing } = await supabase.from("products").select("id").eq("slug", p.slug).maybeSingle();
    let productId = existing?.id as string | undefined;

    if (!productId) {
      const { data, error } = await supabase
        .from("products")
        .insert({
          name: p.name,
          slug: p.slug,
          category_id: categoryId,
          tagline: p.tagline,
          description: p.description,
          tags: p.tags,
          is_veg: true,
          is_featured: Boolean(p.featured),
          in_stock: true,
          is_published: true,
          sort_order: index + 1,
          ...seo,
        })
        .select("id")
        .single();
      if (error) throw new Error(`Product ${p.slug}: ${error.message}`);
      productId = data.id as string;

      const { error: vErr } = await supabase
        .from("product_variants")
        .insert(variantRows(productId, p.variants));
      if (vErr) throw new Error(`Variants ${p.slug}: ${vErr.message}`);
      console.log(`  + product ${p.name}`);
    } else if (force) {
      await supabase
        .from("products")
        .update({ tagline: p.tagline, description: p.description, tags: p.tags, ...seo })
        .eq("id", productId);
      console.log(`  ~ product ${p.name} (updated)`);
    }

    if (syncPrices && existing) {
      const { error: delErr } = await supabase.from("product_variants").delete().eq("product_id", productId);
      if (delErr) throw new Error(`Variants ${p.slug}: ${delErr.message}`);
      const { error: insErr } = await supabase.from("product_variants").insert(variantRows(productId, p.variants));
      if (insErr) throw new Error(`Variants ${p.slug}: ${insErr.message}`);
      console.log(`  ₹ ${p.name}: ${p.variants.map((v) => `${v.label} ${v.price ?? "ask"}`).join(", ")}`);
    }

    const { data: current } = await supabase.from("product_images").select("id, storage_path").eq("product_id", productId);
    const seeded = (current ?? []).filter((img) => img.storage_path && seededProductPath(p.slug).test(img.storage_path));
    const photos = findSeedPhotos(p.slug);

    if (replacePhotos && photos.length && seeded.length) {
      await supabase.from("product_images").delete().in("id", seeded.map((img) => img.id));
      await supabase.storage.from(BUCKET).remove(seeded.map((img) => img.storage_path!));
      console.log(`    ↻ removed ${seeded.length} old seed photo(s)`);
    } else if (force && seeded.length) {
      await supabase.from("product_images").update({ alt_text: p.imageAlt }).in("id", seeded.map((img) => img.id));
    }

    const remaining = (current?.length ?? 0) - (replacePhotos && photos.length ? seeded.length : 0);
    if (!remaining) {
      const sources = photos.length ? photos : [join(ROOT, "public", "placeholders", `${p.slug}.webp`)];
      for (const [i, file] of sources.entries()) {
        const path = replacePhotos
          ? `products/${p.slug}/${p.slug}-crunchy-snackzzz-katni-${VERSION}-${i + 1}.webp`
          : `products/${p.slug}/${p.slug}-crunchy-snackzzz-katni-${i + 1}.webp`;
        const uploaded = await uploadWebp(readFileSync(file), path);
        const { error } = await supabase.from("product_images").insert({
          product_id: productId,
          url: uploaded.url,
          storage_path: path,
          alt_text: i === 0 ? p.imageAlt : `${p.imageAlt} – photo ${i + 1}`,
          width: uploaded.width,
          height: uploaded.height,
          sort_order: i,
        });
        if (error) throw new Error(`Image ${p.slug}: ${error.message}`);
      }
      console.log(`    ↳ ${sources.length} image(s) ${photos.length ? "from seed-images/" : "(placeholder)"}`);
    }
  }
}

async function seedFaqs() {
  const { count } = await supabase.from("faqs").select("id", { count: "exact", head: true });
  if (count) return console.log("  = FAQs already present, skipped");
  const { error } = await supabase
    .from("faqs")
    .insert(FAQS.map((f, i) => ({ question: f.question, answer: f.answer, sort_order: i + 1, is_published: true })));
  if (error) throw new Error(`FAQs: ${error.message}`);
  console.log(`  + ${FAQS.length} FAQs`);
}

async function seedSettings() {
  const { data, error } = await supabase.from("site_settings").select("*").eq("id", 1).single();
  if (error) throw new Error(`Settings: ${error.message}`);
  const patch: Record<string, unknown> = {};
  if (force || !data.default_meta_title) patch.default_meta_title = BRAND.defaultMetaTitle;
  if (force || !data.default_meta_description) patch.default_meta_description = BRAND.defaultMetaDescription;
  if (data.latitude === null && data.longitude === null) {
    patch.latitude = BRAND.latitude;
    patch.longitude = BRAND.longitude;
  }
  if (!data.banner_text) patch.banner_text = "Diwali orders are open! Book your namkeen, mathri and sweets hampers early on WhatsApp.";
  if (Object.keys(patch).length) {
    const { error: uErr } = await supabase.from("site_settings").update(patch).eq("id", 1);
    if (uErr) throw new Error(`Settings: ${uErr.message}`);
    console.log("  + default settings");
  }
}

async function main() {
  console.log(`Seeding ${url}${force ? " (force)" : ""}`);
  const categoryIds = await seedCategories();
  await seedProducts(categoryIds);
  await seedFaqs();
  await seedSettings();
  console.log("✓ Done. Open /admin to edit prices, ingredients and shelf life.");
}

main().catch((error) => {
  console.error("✗ Seed failed:", error instanceof Error ? error.message : error);
  process.exit(1);
});
