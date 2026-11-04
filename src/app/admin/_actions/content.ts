"use server";

import { withAdmin, type ActionResult } from "@/lib/auth/require-admin";
import { sanitizeLine, sanitizeMultiline } from "@/lib/sanitize";
import { defaultCategoryDescription, defaultCategoryTitle } from "@/lib/seo-defaults";
import { slugify } from "@/lib/slug";
import {
  categoryFormSchema,
  extractVerificationTokens,
  parseProfileLinks,
  faqFormSchema,
  fieldErrors,
  idListSchema,
  settingsFormSchema,
  type CategoryFormValues,
  type FaqFormValues,
  type SettingsFormValues,
} from "@/lib/validation/admin";
import { CACHE_TAGS, refreshPublic } from "./revalidate";

const NO_ID = "00000000-0000-0000-0000-000000000000";

// ---------------------------------------------------------------- categories

export async function saveCategory(
  id: string | null,
  input: CategoryFormValues,
): Promise<ActionResult<{ id: string; slug: string }>> {
  return withAdmin(async ({ supabase }) => {
    const parsed = categoryFormSchema.safeParse(input);
    if (!parsed.success) return { ok: false, error: "Please fix the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };
    const v = parsed.data;
    const name = sanitizeLine(v.name);
    const slug = slugify(v.slug) || slugify(name);
    const intro = sanitizeMultiline(v.intro) || null;

    const { data: clash } = await supabase.from("categories").select("id").eq("slug", slug).neq("id", id ?? NO_ID).maybeSingle();
    if (clash) return { ok: false, error: "That URL slug is already used.", fieldErrors: { slug: "Already used by another category" } };

    const row = {
      name,
      slug,
      intro,
      image_alt: sanitizeLine(v.imageAlt) || null,
      meta_title: sanitizeLine(v.metaTitle) || defaultCategoryTitle(name),
      meta_description: sanitizeLine(v.metaDescription) || defaultCategoryDescription(name, intro),
    };

    let categoryId = id;
    let slugChanged = false;
    if (id) {
      const { data: before } = await supabase.from("categories").select("slug").eq("id", id).maybeSingle();
      if (!before) return { ok: false, error: "This category no longer exists." };
      slugChanged = before.slug !== slug;
      const { error } = await supabase.from("categories").update(row).eq("id", id);
      if (error) return { ok: false, error: `Couldn't save: ${error.message}` };
    } else {
      const { data: last } = await supabase.from("categories").select("sort_order").order("sort_order", { ascending: false }).limit(1).maybeSingle();
      const { data, error } = await supabase
        .from("categories")
        .insert({ ...row, sort_order: (last?.sort_order ?? 0) + 1 })
        .select("id")
        .single();
      if (error) return { ok: false, error: `Couldn't create: ${error.message}` };
      categoryId = data.id;
    }

    refreshPublic(CACHE_TAGS.catalog, ...(slugChanged ? [CACHE_TAGS.redirects] : []));
    return { ok: true, message: id ? "Category saved." : "Category created.", data: { id: categoryId!, slug } };
  });
}

export async function deleteCategory(id: string): Promise<ActionResult> {
  return withAdmin(async ({ supabase }) => {
    if (!idListSchema.safeParse([id]).success) return { ok: false, error: "Invalid request." };
    const { count } = await supabase.from("products").select("id", { count: "exact", head: true }).eq("category_id", id);
    if (count) return { ok: false, error: `Move or delete its ${count} product(s) first.` };
    const { error } = await supabase.from("categories").delete().eq("id", id);
    if (error) return { ok: false, error: "Couldn't delete the category." };
    refreshPublic(CACHE_TAGS.catalog);
    return { ok: true, message: "Category deleted." };
  });
}

export async function reorderCategories(ids: string[]): Promise<ActionResult> {
  return withAdmin(async ({ supabase }) => {
    const parsed = idListSchema.safeParse(ids);
    if (!parsed.success) return { ok: false, error: "Invalid order." };
    const { error } = await supabase.rpc("reorder_categories", { p_ids: parsed.data });
    if (error) return { ok: false, error: "Couldn't save the new order." };
    refreshPublic(CACHE_TAGS.catalog);
    return { ok: true, message: "Order saved." };
  });
}

// ---------------------------------------------------------------------- FAQs

export async function saveFaq(id: string | null, input: FaqFormValues): Promise<ActionResult<{ id: string }>> {
  return withAdmin(async ({ supabase }) => {
    const parsed = faqFormSchema.safeParse(input);
    if (!parsed.success) return { ok: false, error: "Please fix the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };
    const row = {
      question: sanitizeLine(parsed.data.question),
      answer: sanitizeMultiline(parsed.data.answer),
      is_published: parsed.data.isPublished,
    };
    if (id) {
      const { error } = await supabase.from("faqs").update(row).eq("id", id);
      if (error) return { ok: false, error: "Couldn't save the FAQ." };
      refreshPublic(CACHE_TAGS.faqs);
      return { ok: true, message: "FAQ saved.", data: { id } };
    }
    const { data: last } = await supabase.from("faqs").select("sort_order").order("sort_order", { ascending: false }).limit(1).maybeSingle();
    const { data, error } = await supabase
      .from("faqs")
      .insert({ ...row, sort_order: (last?.sort_order ?? 0) + 1 })
      .select("id")
      .single();
    if (error) return { ok: false, error: "Couldn't add the FAQ." };
    refreshPublic(CACHE_TAGS.faqs);
    return { ok: true, message: "FAQ added.", data: { id: data.id } };
  });
}

export async function deleteFaq(id: string): Promise<ActionResult> {
  return withAdmin(async ({ supabase }) => {
    if (!idListSchema.safeParse([id]).success) return { ok: false, error: "Invalid request." };
    const { error } = await supabase.from("faqs").delete().eq("id", id);
    if (error) return { ok: false, error: "Couldn't delete the FAQ." };
    refreshPublic(CACHE_TAGS.faqs);
    return { ok: true, message: "FAQ deleted." };
  });
}

export async function reorderFaqs(ids: string[]): Promise<ActionResult> {
  return withAdmin(async ({ supabase }) => {
    const parsed = idListSchema.safeParse(ids);
    if (!parsed.success) return { ok: false, error: "Invalid order." };
    const { error } = await supabase.rpc("reorder_faqs", { p_ids: parsed.data });
    if (error) return { ok: false, error: "Couldn't save the new order." };
    refreshPublic(CACHE_TAGS.faqs);
    return { ok: true, message: "Order saved." };
  });
}

// ------------------------------------------------------------------ settings

export async function saveSettings(input: SettingsFormValues): Promise<ActionResult> {
  return withAdmin(async ({ supabase }) => {
    const parsed = settingsFormSchema.safeParse(input);
    if (!parsed.success) return { ok: false, error: "Please fix the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };
    const v = parsed.data;

    const verification = v.googleSiteVerification ? extractVerificationTokens(v.googleSiteVerification) : null;
    if (v.googleSiteVerification && !verification) {
      return {
        ok: false,
        error: "Please fix the highlighted fields.",
        fieldErrors: { googleSiteVerification: "Paste up to 3 codes (or whole meta tags) from Search Console" },
      };
    }

    const { error } = await supabase
      .from("site_settings")
      .update({
        whatsapp_number: v.whatsappNumber.replace(/\D/g, ""),
        instagram_url: v.instagramUrl || null,
        profile_links: parseProfileLinks(v.profileLinks) ?? [],
        phone: sanitizeLine(v.phone),
        address: sanitizeLine(v.address),
        city: sanitizeLine(v.city),
        region: sanitizeLine(v.region),
        postal_code: v.postalCode || null,
        latitude: v.latitude === "" ? null : Number(v.latitude),
        longitude: v.longitude === "" ? null : Number(v.longitude),
        price_range: sanitizeLine(v.priceRange) || null,
        opening_hours: v.openingHours.map((h) => ({ days: h.days, opens: h.opens, closes: h.closes })),
        banner_text: sanitizeLine(v.bannerText) || null,
        banner_enabled: v.bannerEnabled,
        festive_mode: v.festiveMode,
        order_lead_days: Number(v.orderLeadDays),
        google_site_verification: verification,
        default_meta_title: sanitizeLine(v.defaultMetaTitle) || null,
        default_meta_description: sanitizeLine(v.defaultMetaDescription) || null,
      })
      .eq("id", 1);
    if (error) return { ok: false, error: `Couldn't save settings: ${error.message}` };

    // Settings feed every page (header, footer, schema), so refresh everything.
    refreshPublic(CACHE_TAGS.settings, CACHE_TAGS.catalog, CACHE_TAGS.faqs);
    return { ok: true, message: "Settings saved. The live site is updated." };
  });
}
