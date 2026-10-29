/**
 * Generates favicons, app icons, the OG logo and placeholder product images.
 *
 *   npm run assets
 *
 * Logo source: seed-images/logo.png if present, otherwise public/brand/logo.svg.
 */
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";
import { CATEGORIES, PRODUCTS } from "../src/content/catalog";
import { placeholderSvg } from "./lib/placeholder-art";

const ROOT = join(__dirname, "..");
const PEACH = { r: 251, g: 227, b: 207, alpha: 1 };

function logoSource(): string {
  const png = join(ROOT, "seed-images", "logo.png");
  if (!existsSync(png)) throw new Error("Put your logo at seed-images/logo.png first.");
  return png;
}

async function logoPng(size: number, background?: typeof PEACH, padding = 0): Promise<Buffer> {
  const inner = Math.round(size * (1 - padding * 2));
  const logo = await sharp(logoSource(), { density: 384 })
    .resize(inner, inner, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();
  return sharp({
    create: { width: size, height: size, channels: 4, background: background ?? { r: 0, g: 0, b: 0, alpha: 0 } },
  })
    .composite([{ input: logo, gravity: "center" }])
    .png()
    .toBuffer();
}

/** Minimal ICO writer: embeds PNG images (supported by every modern browser). */
function buildIco(images: { size: number; data: Buffer }[]): Buffer {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  const entries: Buffer[] = [];
  let offset = 6 + images.length * 16;
  for (const img of images) {
    const e = Buffer.alloc(16);
    e.writeUInt8(img.size >= 256 ? 0 : img.size, 0);
    e.writeUInt8(img.size >= 256 ? 0 : img.size, 1);
    e.writeUInt8(0, 2);
    e.writeUInt8(0, 3);
    e.writeUInt16LE(1, 4);
    e.writeUInt16LE(32, 6);
    e.writeUInt32LE(img.data.length, 8);
    e.writeUInt32LE(offset, 12);
    offset += img.data.length;
    entries.push(e);
  }
  return Buffer.concat([header, ...entries, ...images.map((i) => i.data)]);
}

async function main() {
  const brandDir = join(ROOT, "public", "brand");
  const iconsDir = join(ROOT, "public", "icons");
  const placeholdersDir = join(ROOT, "public", "placeholders");
  const appDir = join(ROOT, "src", "app");
  for (const dir of [brandDir, iconsDir, placeholdersDir]) mkdirSync(dir, { recursive: true });

  console.log(`Logo source: ${logoSource().replace(ROOT + "/", "")}`);

  writeFileSync(join(brandDir, "crunchy-snackzzz-logo-512.png"), await logoPng(512));
  writeFileSync(join(brandDir, "crunchy-snackzzz-logo-192.png"), await logoPng(192));
  writeFileSync(join(iconsDir, "icon-192.png"), await logoPng(192));
  writeFileSync(join(iconsDir, "icon-512.png"), await logoPng(512));
  writeFileSync(join(iconsDir, "maskable-512.png"), await logoPng(512, PEACH, 0.1));
  writeFileSync(join(appDir, "icon.png"), await logoPng(192));
  writeFileSync(join(appDir, "apple-icon.png"), await logoPng(180, PEACH, 0.06));
  writeFileSync(
    join(appDir, "favicon.ico"),
    buildIco(await Promise.all([16, 32, 48].map(async (size) => ({ size, data: await logoPng(size) })))),
  );
  console.log("✓ favicon.ico, icon.png, apple-icon.png, manifest icons, logo PNGs");

  for (const product of PRODUCTS) {
    const svg = placeholderSvg(product.motif, product.category, product.slug);
    await sharp(Buffer.from(svg)).webp({ quality: 82 }).toFile(join(placeholdersDir, `${product.slug}.webp`));
  }
  for (const category of CATEGORIES) {
    const lead = PRODUCTS.find((p) => p.category === category.slug)!;
    const svg = placeholderSvg(lead.motif, category.slug, `category-${category.slug}`);
    await sharp(Buffer.from(svg)).webp({ quality: 82 }).toFile(join(placeholdersDir, `category-${category.slug}.webp`));
  }
  await sharp(Buffer.from(placeholderSvg("nacho", "namkeen", "default-snack")))
    .webp({ quality: 80 })
    .toFile(join(placeholdersDir, "snack.webp"));
  console.log(`✓ ${PRODUCTS.length + CATEGORIES.length + 1} placeholder images in public/placeholders/`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
