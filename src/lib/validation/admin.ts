import { z } from "zod";
import { SLUG_PATTERN } from "@/lib/slug";

/*
 * Admin form schemas. Shared by the client (react-hook-form) and the server
 * (every server action re-parses its input). All objects are strict, so any
 * unexpected field is rejected. The server additionally sanitises text.
 */

const text = (max: number, label = "This field") =>
  z.string().trim().max(max, `${label} must be ${max} characters or fewer`);

const required = (min: number, max: number, label: string) =>
  z.string().trim().min(min, `${label} is required`).max(max, `${label} must be ${max} characters or fewer`);

const slug = z
  .string()
  .trim()
  .min(2, "Slug is required")
  .max(80, "Slug must be 80 characters or fewer")
  .regex(SLUG_PATTERN, "Use lowercase letters, numbers and single hyphens only");

const uuid = z.string().regex(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i, "Invalid id");

// ---------------------------------------------------------------- products

export const variantSchema = z.strictObject({
  id: z.union([uuid, z.literal("")]),
  weightLabel: required(1, 30, "Pack size"),
  price: z
    .string()
    .trim()
    .regex(/^\d{0,7}$/, "Whole rupees only (e.g. 120)"),
});

export const productFormSchema = z.strictObject({
  name: required(2, 100, "Name"),
  slug,
  categoryId: uuid.or(z.literal("")).refine((v) => v !== "", "Choose a category"),
  tagline: text(140, "Tagline"),
  description: text(5000, "Description"),
  ingredients: text(2000, "Ingredients"),
  shelfLife: text(200, "Shelf life"),
  storageTips: text(1000, "Storage tips"),
  tags: text(400, "Tags"),
  isVeg: z.boolean(),
  isFeatured: z.boolean(),
  inStock: z.boolean(),
  isPublished: z.boolean(),
  metaTitle: text(70, "Meta title"),
  metaDescription: text(170, "Meta description"),
  variants: z.array(variantSchema).max(12, "Up to 12 pack sizes"),
});

export type ProductFormValues = z.infer<typeof productFormSchema>;

export const productFlagSchema = z.strictObject({
  id: uuid,
  field: z.enum(["is_published", "is_featured", "in_stock"]),
  value: z.boolean(),
});

export const idListSchema = z.array(uuid).min(1).max(500);

// -------------------------------------------------------------- categories

export const categoryFormSchema = z.strictObject({
  name: required(2, 80, "Name"),
  slug,
  intro: text(2000, "Intro"),
  imageAlt: text(160, "Image alt text"),
  metaTitle: text(70, "Meta title"),
  metaDescription: text(170, "Meta description"),
});

export type CategoryFormValues = z.infer<typeof categoryFormSchema>;

// -------------------------------------------------------------------- FAQs

export const faqFormSchema = z.strictObject({
  question: required(5, 300, "Question"),
  answer: required(5, 3000, "Answer"),
  isPublished: z.boolean(),
});

export type FaqFormValues = z.infer<typeof faqFormSchema>;

// ---------------------------------------------------------------- settings

const DAY = z.enum(["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"]);
const TIME = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use HH:MM");

export const settingsFormSchema = z.strictObject({
  whatsappNumber: z
    .string()
    .trim()
    .regex(/^\+?[\d\s-]{10,20}$/, "Enter the number with country code, e.g. +91 93038 45207"),
  instagramUrl: z
    .string()
    .trim()
    .max(200)
    .refine((v) => v === "" || /^https:\/\/(www\.)?instagram\.com\/[A-Za-z0-9._/-]+$/.test(v), {
      message: "Use a full link like https://www.instagram.com/yourhandle",
    }),
  profileLinks: z
    .string()
    .trim()
    .max(2000)
    .refine((v) => parseProfileLinks(v) !== null, {
      message: "One full https:// link per line (up to 8), e.g. your Google Business Profile and Justdial pages",
    }),
  phone: required(5, 30, "Phone"),
  address: required(3, 200, "Address"),
  city: required(2, 80, "City"),
  region: required(2, 80, "State"),
  postalCode: z
    .string()
    .trim()
    .refine((v) => v === "" || /^\d{6}$/.test(v), { message: "6-digit PIN code" }),
  latitude: z
    .string()
    .trim()
    .refine((v) => v === "" || (Number.isFinite(Number(v)) && Math.abs(Number(v)) <= 90), { message: "Latitude between -90 and 90" }),
  longitude: z
    .string()
    .trim()
    .refine((v) => v === "" || (Number.isFinite(Number(v)) && Math.abs(Number(v)) <= 180), {
      message: "Longitude between -180 and 180",
    }),
  priceRange: text(20, "Price range"),
  openingHours: z
    .array(
      z.strictObject({
        days: z.array(DAY).min(1, "Pick at least one day"),
        opens: TIME,
        closes: TIME,
      }),
    )
    .max(7),
  bannerText: text(200, "Banner text"),
  bannerEnabled: z.boolean(),
  festiveMode: z.boolean(),
  orderLeadDays: z
    .string()
    .trim()
    .regex(/^\d{1,2}$/, "Whole days, 0–30")
    .refine((v) => Number(v) <= 30, { message: "Whole days, 0–30" }),
  googleSiteVerification: z.string().trim().max(600),
  defaultMetaTitle: text(70, "Default meta title"),
  defaultMetaDescription: text(170, "Default meta description"),
});

export type SettingsFormValues = z.infer<typeof settingsFormSchema>;

// -------------------------------------------------------------------- auth

export const loginSchema = z.strictObject({
  email: z.email("Enter a valid email").max(254),
  password: z.string().min(1, "Enter your password").max(200),
  next: z.string().max(200).optional(),
});

export const emailSchema = z.strictObject({ email: z.email("Enter a valid email").max(254) });

export const newPasswordSchema = z
  .strictObject({
    password: z.string().min(10, "Use at least 10 characters").max(200),
    confirm: z.string().max(200),
  })
  .refine((v) => v.password === v.confirm, { message: "Passwords don't match", path: ["confirm"] });

// ------------------------------------------------------------------ helpers

export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "form";
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}

/** Accepts a bare token or a pasted <meta name="google-site-verification" content="…"> tag. */
/**
 * Search Console codes from what the owner pasted: whole meta tags or bare codes,
 * separated by spaces, commas or new lines. Up to three (old + new domain during a
 * move). Returns them space-separated, or null if any piece is not a valid code.
 */
export function extractVerificationTokens(value: string): string | null {
  const v = value.trim();
  if (!v) return null;
  // Swap each pasted meta tag for its code, so tags and bare codes can be mixed.
  const flat = v
    .replace(/<meta\b[^>]*?content=["']([^"']+)["'][^>]*>/gi, " $1 ")
    .replace(/content=["']([^"']+)["']/gi, " $1 ");
  const tokens = flat.split(/[\s,]+/).filter(Boolean);
  const unique = [...new Set(tokens)];
  if (!unique.length || unique.length > 3) return null;
  return unique.every((t) => /^[A-Za-z0-9_-]{10,100}$/.test(t)) ? unique.join(" ") : null;
}

/** "Profile links" box: one https:// URL per line (or space/comma separated), max 8. Null if any is invalid. */
export function parseProfileLinks(value: string): string[] | null {
  const links = [...new Set(value.split(/[\s,]+/).map((l) => l.trim()).filter(Boolean))];
  if (links.length > 8) return null;
  const ok = links.every((l) => {
    if (l.length > 300) return false;
    try {
      return new URL(l).protocol === "https:";
    } catch {
      return false;
    }
  });
  return ok ? links : null;
}
