/**
 * Smart SEO defaults shared by the public site (metadata) and the admin portal
 * (auto-fill + Google preview). No server-only imports here.
 */

export const BRAND_NAME = "Crunchy Snackzzz";
export const BRAND_CITY = "Katni";
export const META_TITLE_MAX = 60;
export const META_DESCRIPTION_MAX = 160;

/** Shorten at a word boundary without cutting words in half. */
export function truncateWords(text: string, max: number): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max + 1);
  const lastSpace = cut.lastIndexOf(" ");
  const base = (lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : clean.slice(0, max)).replace(/[\s,;:–—-]+$/, "");
  return base.length < clean.length && base.length <= max - 1 ? `${base}…` : base.slice(0, max);
}

function firstFitting(candidates: string[], max: number): string {
  for (const candidate of candidates) {
    if (candidate.length <= max) return candidate;
  }
  return truncateWords(candidates[candidates.length - 1], max);
}

export function defaultProductTitle(name: string): string {
  return firstFitting(
    [`${name} | ${BRAND_NAME}, ${BRAND_CITY}`, `${name} in ${BRAND_CITY} | ${BRAND_NAME}`, `${name} | ${BRAND_NAME}`, name],
    META_TITLE_MAX,
  );
}

const CATEGORY_PHRASES: Record<string, string> = {
  namkeen: "homemade namkeen, made fresh to order with no palm oil",
  mathri: "homemade mathri made for your chai, no palm oil",
  sweets: "homemade Indian sweets for Diwali, gifting and celebrations",
};

export function defaultProductDescription(input: {
  name: string;
  tagline?: string | null;
  categorySlug?: string | null;
  categoryName?: string | null;
}): string {
  const lead = input.tagline?.trim() ? `${input.tagline.trim().replace(/[.!]+$/, "")}. ` : "";
  const phrase =
    (input.categorySlug && CATEGORY_PHRASES[input.categorySlug]) ||
    (input.categoryName ? `${input.categoryName.toLowerCase()} from ${BRAND_CITY}` : "snacks from Katni");
  return firstFitting(
    [
      `${lead}Buy ${input.name} in ${BRAND_CITY} from ${BRAND_NAME} – ${phrase}. Order easily on WhatsApp.`,
      `${lead}Buy ${input.name} in ${BRAND_CITY} from ${BRAND_NAME} – ${phrase}. Order on WhatsApp.`,
      `${lead}Buy ${input.name} in ${BRAND_CITY} from ${BRAND_NAME}. Order easily on WhatsApp.`,
      `Buy ${input.name} in ${BRAND_CITY} from ${BRAND_NAME} – ${phrase}. Order easily on WhatsApp.`,
      `Buy ${input.name} in ${BRAND_CITY} from ${BRAND_NAME}. Order on WhatsApp.`,
    ],
    META_DESCRIPTION_MAX,
  );
}

export function defaultCategoryTitle(name: string): string {
  return firstFitting(
    [`${name} in ${BRAND_CITY} | Order Online | ${BRAND_NAME}`, `${name} in ${BRAND_CITY} | ${BRAND_NAME}`, name],
    META_TITLE_MAX,
  );
}

export function defaultCategoryDescription(name: string, intro?: string | null): string {
  if (intro?.trim()) return truncateWords(intro, META_DESCRIPTION_MAX);
  return firstFitting(
    [
      `Buy ${name.toLowerCase()} in ${BRAND_CITY} from ${BRAND_NAME}. Browse the full range online and order easily on WhatsApp for pickup or delivery.`,
      `Buy ${name.toLowerCase()} in ${BRAND_CITY} from ${BRAND_NAME}. Order easily on WhatsApp.`,
    ],
    META_DESCRIPTION_MAX,
  );
}

export function defaultImageAlt(productName: string, index = 0): string {
  const base = `Homemade ${productName} from ${BRAND_NAME}`;
  return index > 0 ? `${base} – photo ${index + 1}` : base;
}
