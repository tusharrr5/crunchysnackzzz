"use server";

import { withAdmin, type ActionResult } from "@/lib/auth/require-admin";
import { sanitizeLine, sanitizeMultiline } from "@/lib/sanitize";
import { defaultProductDescription, defaultProductTitle } from "@/lib/seo-defaults";
import { slugify } from "@/lib/slug";
import { STORAGE_BUCKET } from "@/lib/env";
import {
  fieldErrors,
  idListSchema,
  productFlagSchema,
  productFormSchema,
  type ProductFormValues,
} from "@/lib/validation/admin";
import { CACHE_TAGS, refreshPublic } from "./revalidate";

function parseTags(raw: string): string[] {
  const seen = new Set<string>();
  for (const part of raw.split(",")) {
    const tag = sanitizeLine(part).replace(/^#/, "").slice(0, 40);
    if (tag) seen.add(tag);
  }
  return [...seen].slice(0, 20);
}

export async function saveProduct(
  id: string | null,
  input: ProductFormValues,
): Promise<ActionResult<{ id: string; slug: string }>> {
  return withAdmin(async ({ supabase }) => {
    const parsed = productFormSchema.safeParse(input);
    if (!parsed.success) return { ok: false, error: "Please fix the highlighted fields.", fieldErrors: fieldErrors(parsed.error) };
    const v = parsed.data;

    const name = sanitizeLine(v.name);
    const slug = slugify(v.slug) || slugify(name);
    const { data: category } = await supabase.from("categories").select("id, slug, name").eq("id", v.categoryId).maybeSingle();
    if (!category) return { ok: false, error: "Choose a category.", fieldErrors: { categoryId: "Choose a category" } };

    const { data: clash } = await supabase.from("products").select("id").eq("slug", slug).neq("id", id ?? "00000000-0000-0000-0000-000000000000").maybeSingle();
    if (clash) return { ok: false, error: "That URL slug is already used.", fieldErrors: { slug: "Already used by another product" } };

    const tagline = sanitizeLine(v.tagline) || null;
    const row = {
      name,
      slug,
      category_id: category.id,
      tagline,
      description: sanitizeMultiline(v.description) || null,
      ingredients: sanitizeMultiline(v.ingredients) || null,
      shelf_life: sanitizeLine(v.shelfLife) || null,
      storage_tips: sanitizeMultiline(v.storageTips) || null,
      tags: parseTags(v.tags),
      is_veg: v.isVeg,
      is_featured: v.isFeatured,
      in_stock: v.inStock,
      is_published: v.isPublished,
      // Sensible SEO defaults when left empty.
      meta_title: sanitizeLine(v.metaTitle) || defaultProductTitle(name),
      meta_description:
        sanitizeLine(v.metaDescription) ||
        defaultProductDescription({ name, tagline, categorySlug: category.slug, categoryName: category.name }),
    };

    let productId = id;
    let previousSlug: string | null = null;
    if (id) {
      const { data: before } = await supabase.from("products").select("slug").eq("id", id).maybeSingle();
      if (!before) return { ok: false, error: "This product no longer exists." };
      previousSlug = before.slug;
      const { error } = await supabase.from("products").update(row).eq("id", id);
      if (error) return { ok: false, error: `Couldn't save: ${error.message}` };
    } else {
      const { data: last } = await supabase.from("products").select("sort_order").order("sort_order", { ascending: false }).limit(1).maybeSingle();
      const { data, error } = await supabase
        .from("products")
        .insert({ ...row, sort_order: (last?.sort_order ?? 0) + 1 })
        .select("id")
        .single();
      if (error) return { ok: false, error: `Couldn't create: ${error.message}` };
      productId = data.id;
    }

    // Sync price variants: update kept rows, insert new ones, delete removed ones.
    const { data: existing } = await supabase.from("product_variants").select("id").eq("product_id", productId!);
    const keepIds = new Set(v.variants.map((x) => x.id).filter(Boolean));
    const removed = (existing ?? []).map((x) => x.id).filter((x) => !keepIds.has(x));
    if (removed.length) await supabase.from("product_variants").delete().in("id", removed);
    for (const [index, variant] of v.variants.entries()) {
      const values = {
        weight_label: sanitizeLine(variant.weightLabel),
        price: variant.price === "" ? null : Number(variant.price),
        sort_order: index,
      };
      if (variant.id) {
        await supabase.from("product_variants").update(values).eq("id", variant.id).eq("product_id", productId!);
      } else {
        await supabase.from("product_variants").insert({ ...values, product_id: productId! });
      }
    }

    refreshPublic(CACHE_TAGS.catalog, ...(previousSlug && previousSlug !== slug ? [CACHE_TAGS.redirects] : []));
    return {
      ok: true,
      message:
        previousSlug && previousSlug !== slug
          ? `Saved. /products/${previousSlug} now redirects to /products/${slug}.`
          : id
            ? "Product saved."
            : "Product created.",
      data: { id: productId!, slug },
    };
  });
}

export async function setProductFlag(input: { id: string; field: string; value: boolean }): Promise<ActionResult> {
  return withAdmin(async ({ supabase }) => {
    const parsed = productFlagSchema.safeParse(input);
    if (!parsed.success) return { ok: false, error: "Invalid request." };
    const { id, field, value } = parsed.data;
    const patch =
      field === "is_published" ? { is_published: value } : field === "is_featured" ? { is_featured: value } : { in_stock: value };
    const { error } = await supabase.from("products").update(patch).eq("id", id);
    if (error) return { ok: false, error: "Couldn't update the product." };
    refreshPublic(CACHE_TAGS.catalog);
    return { ok: true };
  });
}

export async function reorderProducts(ids: string[]): Promise<ActionResult> {
  return withAdmin(async ({ supabase }) => {
    const parsed = idListSchema.safeParse(ids);
    if (!parsed.success) return { ok: false, error: "Invalid order." };
    const { error } = await supabase.rpc("reorder_products", { p_ids: parsed.data });
    if (error) return { ok: false, error: "Couldn't save the new order." };
    refreshPublic(CACHE_TAGS.catalog);
    return { ok: true, message: "Order saved." };
  });
}

/** Removes storage objects that no image row references any more. */
async function removeOrphanedFiles(
  supabase: Awaited<ReturnType<typeof import("@/lib/supabase/server").createServerSupabase>>,
  paths: string[],
) {
  const unique = [...new Set(paths.filter(Boolean))];
  if (!unique.length) return;
  const { data: stillUsed } = await supabase.from("product_images").select("storage_path").in("storage_path", unique);
  const used = new Set((stillUsed ?? []).map((r) => r.storage_path));
  const orphaned = unique.filter((p) => !used.has(p));
  if (orphaned.length) await supabase.storage.from(STORAGE_BUCKET).remove(orphaned);
}

export async function deleteProduct(id: string): Promise<ActionResult> {
  return withAdmin(async ({ supabase }) => {
    const parsed = idListSchema.safeParse([id]);
    if (!parsed.success) return { ok: false, error: "Invalid request." };
    const { data: images } = await supabase.from("product_images").select("storage_path").eq("product_id", id);
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) return { ok: false, error: "Couldn't delete the product." };
    await removeOrphanedFiles(supabase, (images ?? []).map((i) => i.storage_path ?? ""));
    refreshPublic(CACHE_TAGS.catalog);
    return { ok: true, message: "Product deleted." };
  });
}

export async function duplicateProduct(id: string): Promise<ActionResult<{ id: string }>> {
  return withAdmin(async ({ supabase }) => {
    const parsed = idListSchema.safeParse([id]);
    if (!parsed.success) return { ok: false, error: "Invalid request." };
    const { data: source } = await supabase.from("products").select("*").eq("id", id).maybeSingle();
    if (!source) return { ok: false, error: "Product not found." };

    let slug = `${source.slug}-copy`.slice(0, 80);
    for (let n = 2; n < 50; n++) {
      const { data: taken } = await supabase.from("products").select("id").eq("slug", slug).maybeSingle();
      if (!taken) break;
      slug = `${source.slug}-copy-${n}`.slice(0, 80);
    }

    const { data: last } = await supabase.from("products").select("sort_order").order("sort_order", { ascending: false }).limit(1).maybeSingle();
    const { data: copy, error } = await supabase
      .from("products")
      .insert({
        category_id: source.category_id,
        tagline: source.tagline,
        description: source.description,
        ingredients: source.ingredients,
        shelf_life: source.shelf_life,
        storage_tips: source.storage_tips,
        tags: source.tags,
        is_veg: source.is_veg,
        in_stock: source.in_stock,
        name: `${source.name} (copy)`.slice(0, 100),
        slug,
        is_published: false,
        is_featured: false,
        meta_title: null,
        meta_description: null,
        sort_order: (last?.sort_order ?? 0) + 1,
      })
      .select("id")
      .single();
    if (error) return { ok: false, error: `Couldn't duplicate: ${error.message}` };

    const [{ data: variants }, { data: images }] = await Promise.all([
      supabase.from("product_variants").select("weight_label, price, sort_order").eq("product_id", id),
      supabase.from("product_images").select("url, storage_path, alt_text, width, height, sort_order").eq("product_id", id),
    ]);
    if (variants?.length) await supabase.from("product_variants").insert(variants.map((x) => ({ ...x, product_id: copy.id })));
    if (images?.length) await supabase.from("product_images").insert(images.map((x) => ({ ...x, product_id: copy.id })));

    return { ok: true, message: "Duplicated as a hidden draft.", data: { id: copy.id } };
  });
}
