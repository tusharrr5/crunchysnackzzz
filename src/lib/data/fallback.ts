import { BRAND, CATEGORIES, FAQS, PRODUCTS } from "@/content/catalog";
import type { Catalog, Faq, SiteSettings } from "./types";

/**
 * Demo content used when Supabase is not configured, so the public site can
 * be previewed locally before the database exists. Never used in production
 * once NEXT_PUBLIC_SUPABASE_URL and the publishable key are set.
 */

const DEMO_DATE = "2026-10-29T00:00:00.000Z";

export const fallbackSettings: SiteSettings = {
  whatsappNumber: BRAND.whatsappNumber,
  instagramUrl: null,
  profileLinks: [],
  phone: BRAND.phone,
  address: BRAND.address,
  city: BRAND.city,
  region: BRAND.region,
  postalCode: null,
  latitude: BRAND.latitude,
  longitude: BRAND.longitude,
  priceRange: "₹",
  openingHours: [],
  bannerText: "Diwali orders are open! Book your namkeen, mathri and sweets hampers early on WhatsApp.",
  bannerEnabled: true,
  festiveMode: false,
  orderLeadDays: BRAND.orderLeadDays,
  googleSiteVerification: null,
  defaultMetaTitle: BRAND.defaultMetaTitle,
  defaultMetaDescription: BRAND.defaultMetaDescription,
  updatedAt: DEMO_DATE,
};

export function buildFallbackCatalog(): Catalog {
  const categories = CATEGORIES.map((c, index) => ({
    id: `demo-cat-${c.slug}`,
    name: c.name,
    slug: c.slug,
    intro: c.intro,
    imageUrl: `/placeholders/category-${c.slug}.webp`,
    imageAlt: c.imageAlt,
    metaTitle: c.metaTitle,
    metaDescription: c.metaDescription,
    sortOrder: index + 1,
    updatedAt: DEMO_DATE,
  }));

  const products = PRODUCTS.map((p, index) => {
    const category = categories.find((c) => c.slug === p.category)!;
    return {
      id: `demo-${p.slug}`,
      name: p.name,
      slug: p.slug,
      category: { id: category.id, name: category.name, slug: category.slug },
      tagline: p.tagline,
      description: p.description,
      ingredients: null,
      shelfLife: null,
      storageTips: null,
      tags: p.tags,
      isVeg: true,
      isFeatured: Boolean(p.featured),
      inStock: true,
      metaTitle: null,
      metaDescription: null,
      sortOrder: index + 1,
      createdAt: DEMO_DATE,
      updatedAt: DEMO_DATE,
      variants: p.variants.map((v, i) => ({ id: `demo-${p.slug}-v${i}`, weightLabel: v.label, price: v.price })),
      images: [
        {
          id: `demo-${p.slug}-img`,
          url: `/placeholders/${p.slug}.webp`,
          alt: p.imageAlt,
          width: 1200,
          height: 1200,
        },
      ],
    };
  });

  return { categories, products };
}

export const fallbackFaqs: Faq[] = FAQS.map((f, i) => ({ id: `demo-faq-${i}`, ...f }));
