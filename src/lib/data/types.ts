export type DayCode = "Mo" | "Tu" | "We" | "Th" | "Fr" | "Sa" | "Su";

export interface OpeningHoursRow {
  days: DayCode[];
  opens: string; // "09:00"
  closes: string; // "21:00"
}

export interface SiteSettings {
  whatsappNumber: string;
  instagramUrl: string | null;
  /** Other official profiles (Google Business Profile, Justdial …), used as sameAs. */
  profileLinks: string[];
  phone: string;
  address: string;
  city: string;
  region: string;
  postalCode: string | null;
  latitude: number | null;
  longitude: number | null;
  priceRange: string | null;
  openingHours: OpeningHoursRow[];
  bannerText: string | null;
  bannerEnabled: boolean;
  festiveMode: boolean;
  /** Customers are asked to order this many days ahead (everything is made to order). */
  orderLeadDays: number;
  googleSiteVerification: string | null;
  defaultMetaTitle: string | null;
  defaultMetaDescription: string | null;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  intro: string | null;
  imageUrl: string | null;
  imageAlt: string | null;
  metaTitle: string | null;
  metaDescription: string | null;
  sortOrder: number;
  updatedAt: string;
}

export interface CategoryRef {
  id: string;
  name: string;
  slug: string;
}

export interface Variant {
  id: string;
  weightLabel: string;
  price: number | null;
}

export interface ProductImage {
  id: string;
  url: string;
  alt: string;
  width: number | null;
  height: number | null;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  category: CategoryRef;
  tagline: string | null;
  description: string | null;
  ingredients: string | null;
  shelfLife: string | null;
  storageTips: string | null;
  tags: string[];
  isVeg: boolean;
  isFeatured: boolean;
  inStock: boolean;
  metaTitle: string | null;
  metaDescription: string | null;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
  variants: Variant[];
  images: ProductImage[];
}

export interface Catalog {
  categories: Category[];
  products: Product[];
}

export interface Faq {
  id: string;
  question: string;
  answer: string;
}

/** Slim shape sent to client components (product grid, carousel). */
export interface ProductCardData {
  id: string;
  name: string;
  slug: string;
  tagline: string | null;
  categoryName: string;
  categorySlug: string;
  image: ProductImage | null;
  minPrice: number | null;
  firstVariant: string | null;
  firstVariantPrice: number | null;
  /** Pack sizes with prices (null = ask for price). */
  variants: { label: string; price: number | null }[];
  isVeg: boolean;
  inStock: boolean;
  sortOrder: number;
}
