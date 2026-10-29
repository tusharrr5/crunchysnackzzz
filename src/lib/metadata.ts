import type { Metadata } from "next";
import { SITE_URL } from "./env";
import { BRAND_NAME } from "./seo-defaults";

export function absoluteUrl(path = "/"): string {
  if (/^https?:\/\//i.test(path)) return path;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

interface PageMetaInput {
  title: string;
  description: string;
  path: string;
  type?: "website" | "article";
  /** false for routes with their own opengraph-image.tsx (an explicit image here would override it). */
  defaultImage?: boolean;
}

/** The site-wide branded card from app/opengraph-image.tsx. */
const DEFAULT_OG_IMAGE = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: "Crunchy Snackzzz — homemade namkeen, mathri and Indian sweets",
};

/**
 * Per-page metadata: unique absolute <title>, meta description, canonical URL,
 * Open Graph and Twitter card. Pages with their own opengraph-image.tsx
 * (products, categories) override the default image automatically.
 */
export function pageMetadata({ title, description, path, type = "website", defaultImage = true }: PageMetaInput): Metadata {
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    openGraph: {
      type,
      url: path,
      title,
      description,
      siteName: BRAND_NAME,
      locale: "en_IN",
      ...(defaultImage ? { images: [DEFAULT_OG_IMAGE] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      ...(defaultImage ? { images: [DEFAULT_OG_IMAGE.url] } : {}),
    },
  };
}
