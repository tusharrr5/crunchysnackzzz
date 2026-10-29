import type { MetadataRoute } from "next";
import { getCatalog, getSiteSettings } from "@/lib/data/public";
import { absoluteUrl } from "@/lib/metadata";

/**
 * Dynamic sitemap: static pages, every category and every published product,
 * with <lastmod> and image entries. Regenerated whenever the admin portal
 * updates the catalog (same cache tags as the pages).
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [{ categories, products }, settings] = await Promise.all([getCatalog(), getSiteSettings()]);

  const latest = (dates: string[]) =>
    dates.reduce((max, d) => (d > max ? d : max), settings.updatedAt);
  const catalogUpdated = latest([...products.map((p) => p.updatedAt), ...categories.map((c) => c.updatedAt)]);

  const staticPages: MetadataRoute.Sitemap = [
    { url: absoluteUrl("/"), lastModified: catalogUpdated, changeFrequency: "weekly", priority: 1 },
    { url: absoluteUrl("/products"), lastModified: catalogUpdated, changeFrequency: "weekly", priority: 0.9 },
    { url: absoluteUrl("/about"), lastModified: settings.updatedAt, changeFrequency: "monthly", priority: 0.5 },
    { url: absoluteUrl("/contact"), lastModified: settings.updatedAt, changeFrequency: "monthly", priority: 0.6 },
    { url: absoluteUrl("/faq"), lastModified: settings.updatedAt, changeFrequency: "monthly", priority: 0.5 },
  ];

  const categoryPages: MetadataRoute.Sitemap = categories.map((c) => {
    const inCategory = products.filter((p) => p.category.id === c.id);
    return {
      url: absoluteUrl(`/category/${c.slug}`),
      lastModified: latest([c.updatedAt, ...inCategory.map((p) => p.updatedAt)]),
      changeFrequency: "weekly",
      priority: 0.8,
      ...(c.imageUrl ? { images: [absoluteUrl(c.imageUrl)] } : {}),
    };
  });

  const productPages: MetadataRoute.Sitemap = products.map((p) => ({
    url: absoluteUrl(`/products/${p.slug}`),
    lastModified: p.updatedAt,
    changeFrequency: "weekly",
    priority: 0.7,
    ...(p.images.length ? { images: p.images.map((img) => absoluteUrl(img.url)) } : {}),
  }));

  return [...staticPages, ...categoryPages, ...productPages];
}
