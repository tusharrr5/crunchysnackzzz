import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { isSupabaseConfigured } from "@/lib/env";
import { createPublicClient } from "@/lib/supabase/public";
import type { Json } from "@/lib/supabase/database.types";
import { buildFallbackCatalog, fallbackFaqs, fallbackSettings } from "./fallback";
import { CACHE_TAGS } from "./tags";
import type {
  Catalog,
  Category,
  DayCode,
  Faq,
  OpeningHoursRow,
  Product,
  ProductCardData,
  SiteSettings,
} from "./types";

/*
 * Public, cached data access. Every function here is `use cache` + tagged, so
 * pages render to static HTML at build time and are regenerated on demand when
 * the admin portal calls updateTag(). The time-based lifetime is a safety net
 * for edits made directly in the Supabase dashboard.
 */

const DAY_CODES: DayCode[] = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

function parseOpeningHours(value: Json): OpeningHoursRow[] {
  if (!Array.isArray(value)) return [];
  const rows: OpeningHoursRow[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object" || Array.isArray(item)) continue;
    const days = Array.isArray(item.days)
      ? item.days.filter((d): d is DayCode => typeof d === "string" && DAY_CODES.includes(d as DayCode))
      : [];
    const opens = typeof item.opens === "string" ? item.opens : "";
    const closes = typeof item.closes === "string" ? item.closes : "";
    if (days.length && /^\d{2}:\d{2}$/.test(opens) && /^\d{2}:\d{2}$/.test(closes)) {
      rows.push({ days, opens, closes });
    }
  }
  return rows;
}

export async function getSiteSettings(): Promise<SiteSettings> {
  "use cache";
  cacheLife("hours");
  cacheTag(CACHE_TAGS.settings);

  if (!isSupabaseConfigured()) return fallbackSettings;

  const { data, error } = await createPublicClient().from("site_settings").select("*").eq("id", 1).single();
  if (error) throw new Error(`Failed to load site settings: ${error.message}`);

  return {
    whatsappNumber: data.whatsapp_number,
    instagramUrl: data.instagram_url,
    profileLinks: data.profile_links ?? [],
    phone: data.phone,
    address: data.address,
    city: data.city,
    region: data.region,
    postalCode: data.postal_code,
    latitude: data.latitude === null ? null : Number(data.latitude),
    longitude: data.longitude === null ? null : Number(data.longitude),
    priceRange: data.price_range,
    openingHours: parseOpeningHours(data.opening_hours),
    bannerText: data.banner_text,
    bannerEnabled: data.banner_enabled,
    festiveMode: data.festive_mode,
    orderLeadDays: data.order_lead_days ?? 2,
    googleSiteVerification: data.google_site_verification,
    defaultMetaTitle: data.default_meta_title,
    defaultMetaDescription: data.default_meta_description,
    updatedAt: data.updated_at,
  };
}

const PRODUCT_SELECT = `
  id, name, slug, category_id, tagline, description, ingredients, shelf_life, storage_tips, tags,
  is_veg, is_featured, in_stock, meta_title, meta_description, sort_order, created_at, updated_at,
  product_variants ( id, weight_label, price, sort_order ),
  product_images ( id, url, alt_text, width, height, sort_order )
`;

export async function getCatalog(): Promise<Catalog> {
  "use cache";
  cacheLife("hours");
  cacheTag(CACHE_TAGS.catalog);

  if (!isSupabaseConfigured()) return buildFallbackCatalog();

  const supabase = createPublicClient();
  const [categoriesResult, productsResult] = await Promise.all([
    supabase.from("categories").select("*").order("sort_order").order("name"),
    supabase.from("products").select(PRODUCT_SELECT).eq("is_published", true).order("sort_order").order("name"),
  ]);
  if (categoriesResult.error) throw new Error(`Failed to load categories: ${categoriesResult.error.message}`);
  if (productsResult.error) throw new Error(`Failed to load products: ${productsResult.error.message}`);

  const categories: Category[] = categoriesResult.data.map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    intro: c.intro,
    imageUrl: c.image_url,
    imageAlt: c.image_alt,
    metaTitle: c.meta_title,
    metaDescription: c.meta_description,
    sortOrder: c.sort_order,
    updatedAt: c.updated_at,
  }));
  const categoryById = new Map(categories.map((c) => [c.id, c]));

  const products: Product[] = [];
  for (const p of productsResult.data) {
    const category = categoryById.get(p.category_id);
    if (!category) continue;
    products.push({
      id: p.id,
      name: p.name,
      slug: p.slug,
      category: { id: category.id, name: category.name, slug: category.slug },
      tagline: p.tagline,
      description: p.description,
      ingredients: p.ingredients,
      shelfLife: p.shelf_life,
      storageTips: p.storage_tips,
      tags: p.tags ?? [],
      isVeg: p.is_veg,
      isFeatured: p.is_featured,
      inStock: p.in_stock,
      metaTitle: p.meta_title,
      metaDescription: p.meta_description,
      sortOrder: p.sort_order,
      createdAt: p.created_at,
      updatedAt: p.updated_at,
      variants: [...(p.product_variants ?? [])]
        .sort((a, b) => a.sort_order - b.sort_order)
        .map((v) => ({ id: v.id, weightLabel: v.weight_label, price: v.price })),
      images: [...(p.product_images ?? [])]
        .sort((a, b) => a.sort_order - b.sort_order)
        .map((i) => ({ id: i.id, url: i.url, alt: i.alt_text, width: i.width, height: i.height })),
    });
  }

  return { categories, products };
}

export async function getFaqs(): Promise<Faq[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(CACHE_TAGS.faqs);

  if (!isSupabaseConfigured()) return fallbackFaqs;

  const { data, error } = await createPublicClient()
    .from("faqs")
    .select("id, question, answer")
    .eq("is_published", true)
    .order("sort_order");
  if (error) throw new Error(`Failed to load FAQs: ${error.message}`);
  return data;
}

/** Where an old product/category URL should permanently redirect to, if anywhere. */
export async function getRedirectTarget(path: string): Promise<string | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(CACHE_TAGS.redirects);

  if (!isSupabaseConfigured()) return null;

  const { data, error } = await createPublicClient()
    .from("redirects")
    .select("to_path")
    .eq("from_path", path)
    .maybeSingle();
  if (error) throw new Error(`Failed to load redirect: ${error.message}`);
  return data?.to_path ?? null;
}

// ---------------------------------------------------------------------------
// Derived helpers (all read from the cached catalog)
// ---------------------------------------------------------------------------

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  const { categories } = await getCatalog();
  return categories.find((c) => c.slug === slug) ?? null;
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const { products } = await getCatalog();
  return products.find((p) => p.slug === slug) ?? null;
}

export async function getProductsInCategory(categorySlug: string): Promise<Product[]> {
  const { products } = await getCatalog();
  return products.filter((p) => p.category.slug === categorySlug);
}

export async function getRelatedProducts(product: Product, limit = 4): Promise<Product[]> {
  const { products } = await getCatalog();
  const sameCategory = products.filter((p) => p.category.id === product.category.id && p.id !== product.id);
  if (sameCategory.length >= limit) return sameCategory.slice(0, limit);
  const others = products.filter((p) => p.category.id !== product.category.id);
  return [...sameCategory, ...others].slice(0, limit);
}

export function minPrice(product: Pick<Product, "variants">): number | null {
  const prices = product.variants.map((v) => v.price).filter((p): p is number => typeof p === "number");
  return prices.length ? Math.min(...prices) : null;
}

export function toCardData(product: Product): ProductCardData {
  const first = product.variants[0] ?? null;
  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    tagline: product.tagline,
    categoryName: product.category.name,
    categorySlug: product.category.slug,
    image: product.images[0] ?? null,
    minPrice: minPrice(product),
    firstVariant: first?.weightLabel ?? null,
    firstVariantPrice: first?.price ?? null,
    variants: product.variants.map((v) => ({ label: v.weightLabel, price: v.price })),
    isVeg: product.isVeg,
    inStock: product.inStock,
    sortOrder: product.sortOrder,
  };
}
