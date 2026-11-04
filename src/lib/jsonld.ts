import { SITE_URL } from "./env";
import { DAYS, mapSearchUrl } from "./format";
import { absoluteUrl } from "./metadata";
import { BRAND_NAME } from "./seo-defaults";
import type { Faq, Product, SiteSettings } from "./data/types";

/*
 * schema.org JSON-LD builders. Everything is linked through stable @id values
 * so Google can join Organization ↔ WebSite ↔ LocalBusiness ↔ Product.
 */

export const ORG_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const LOCAL_BUSINESS_ID = `${SITE_URL}/#localbusiness`;
export const LOGO_URL = `${SITE_URL}/brand/crunchy-snackzzz-logo-512.png`;

/** Common spellings people type when searching for the brand. */
const ALTERNATE_NAMES = ["Crunchy Snacks", "Crunchy Snackz", "Crunchy Snackzz", "CrunchySnackzzz"];

type JsonLdObject = Record<string, unknown>;

function postalAddress(s: SiteSettings): JsonLdObject {
  return {
    "@type": "PostalAddress",
    streetAddress: s.address,
    addressLocality: s.city,
    addressRegion: s.region,
    ...(s.postalCode ? { postalCode: s.postalCode } : {}),
    addressCountry: "IN",
  };
}

function sameAs(s: SiteSettings): string[] {
  return [...new Set([s.instagramUrl, ...s.profileLinks].filter((u): u is string => !!u))];
}

function telephone(s: SiteSettings): string {
  return s.phone.replace(/[^\d+]/g, "");
}

export function siteGraph(s: SiteSettings): JsonLdObject {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": ORG_ID,
        name: BRAND_NAME,
        alternateName: ALTERNATE_NAMES,
        description: "Homemade namkeen, mathri and Indian sweets, made fresh to order with no palm oil.",
        url: SITE_URL,
        logo: { "@type": "ImageObject", url: LOGO_URL, width: 512, height: 512 },
        image: LOGO_URL,
        telephone: telephone(s),
        address: postalAddress(s),
        ...(sameAs(s).length ? { sameAs: sameAs(s) } : {}),
        contactPoint: [
          {
            "@type": "ContactPoint",
            telephone: telephone(s),
            contactType: "customer service",
            areaServed: "IN",
            availableLanguage: ["English"],
          },
        ],
      },
      {
        "@type": "WebSite",
        "@id": WEBSITE_ID,
        url: SITE_URL,
        name: BRAND_NAME,
        inLanguage: "en-IN",
        publisher: { "@id": ORG_ID },
      },
    ],
  };
}

export function localBusinessSchema(s: SiteSettings, images: string[] = []): JsonLdObject {
  const hours = s.openingHours.map((row) => ({
    "@type": "OpeningHoursSpecification",
    dayOfWeek: row.days.map((code) => DAYS.find((d) => d.code === code)!.schema),
    opens: row.opens,
    closes: row.closes,
  }));

  return {
    "@context": "https://schema.org",
    "@type": "FoodEstablishment",
    "@id": LOCAL_BUSINESS_ID,
    name: BRAND_NAME,
    alternateName: ALTERNATE_NAMES,
    description: `${BRAND_NAME} is a homemade snack shop in ${s.city}, ${s.region}, making namkeen, mathri and Indian sweets fresh to order with no palm oil. Order on WhatsApp for pickup or delivery.`,
    url: SITE_URL,
    logo: LOGO_URL,
    image: [LOGO_URL, ...images.map((src) => absoluteUrl(src))].slice(0, 6),
    telephone: telephone(s),
    address: postalAddress(s),
    ...(s.latitude !== null && s.longitude !== null
      ? { geo: { "@type": "GeoCoordinates", latitude: s.latitude, longitude: s.longitude } }
      : {}),
    hasMap: mapSearchUrl(s),
    ...(s.priceRange ? { priceRange: s.priceRange } : {}),
    ...(hours.length ? { openingHoursSpecification: hours } : {}),
    servesCuisine: "Indian",
    menu: absoluteUrl("/products"),
    areaServed: { "@type": "City", name: s.city },
    parentOrganization: { "@id": ORG_ID },
    ...(sameAs(s).length ? { sameAs: sameAs(s) } : {}),
  };
}

export function productSchema(product: Product): JsonLdObject {
  const url = absoluteUrl(`/products/${product.slug}`);
  // Everything is made fresh after the order is placed.
  const availability = product.inStock ? "https://schema.org/MadeToOrder" : "https://schema.org/OutOfStock";
  const offers = product.variants
    .filter((v) => typeof v.price === "number")
    .map((v) => ({
      "@type": "Offer",
      name: `${product.name} – ${v.weightLabel}`,
      price: v.price,
      priceCurrency: "INR",
      availability,
      itemCondition: "https://schema.org/NewCondition",
      url,
      seller: { "@id": ORG_ID },
    }));

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${url}#product`,
    name: product.name,
    url,
    description: product.description ?? product.tagline ?? product.name,
    image: product.images.map((img) => absoluteUrl(img.url)),
    sku: product.slug,
    brand: { "@type": "Brand", name: BRAND_NAME },
    category: product.category.name,
    ...(product.tags.length ? { keywords: product.tags.join(", ") } : {}),
    ...(offers.length ? { offers: offers.length === 1 ? offers[0] : offers } : {}),
  };
}

export function breadcrumbSchema(items: { name: string; path: string }[]): JsonLdObject {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function faqSchema(faqs: Faq[]): JsonLdObject {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };
}
