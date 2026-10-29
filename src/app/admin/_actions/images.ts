"use server";

import sharp from "sharp";
import { z } from "zod";
import { withAdmin, type ActionResult } from "@/lib/auth/require-admin";
import { STORAGE_BUCKET } from "@/lib/env";
import { sanitizeLine } from "@/lib/sanitize";
import { slugify } from "@/lib/slug";
import { idListSchema } from "@/lib/validation/admin";
import { CACHE_TAGS, refreshPublic } from "./revalidate";

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp"]);
const uuid = z.string().regex(/^[0-9a-f-]{36}$/i);
const altSchema = z.string().trim().min(5, "Alt text needs at least 5 characters").max(160, "Keep alt text under 160 characters");

/**
 * Server-side half of the upload pipeline. The browser already resized and
 * converted to WebP; here we re-validate type/size/content, strip metadata
 * and normalise to WebP with sharp (also covers browsers that can't encode WebP).
 */
async function toWebp(file: File) {
  if (!ALLOWED.has(file.type)) throw new UploadError("Only JPG, PNG or WebP images are allowed.");
  if (file.size > MAX_BYTES) throw new UploadError("Images must be 5 MB or smaller.");
  const input = Buffer.from(await file.arrayBuffer());
  let meta: Awaited<ReturnType<ReturnType<typeof sharp>["metadata"]>>;
  try {
    meta = await sharp(input).metadata();
  } catch {
    throw new UploadError("That file isn't a valid image.");
  }
  if (!meta.format || !["jpeg", "png", "webp"].includes(meta.format)) throw new UploadError("Only JPG, PNG or WebP images are allowed.");
  const { data, info } = await sharp(input)
    .rotate()
    .resize(1600, 1600, { fit: "inside", withoutEnlargement: true })
    .webp({ quality: 82 })
    .toBuffer({ resolveWithObject: true });
  return { data, width: info.width, height: info.height };
}

class UploadError extends Error {}

function fileName(base: string) {
  return `${slugify(base) || "snack"}-crunchy-snackzzz-katni-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}.webp`;
}

export async function uploadProductImage(
  formData: FormData,
): Promise<ActionResult<{ id: string; url: string; width: number; height: number }>> {
  return withAdmin(async ({ supabase }) => {
    const productId = uuid.safeParse(formData.get("productId"));
    const alt = altSchema.safeParse(sanitizeLine(String(formData.get("alt") ?? "")));
    const file = formData.get("file");
    if (!productId.success) return { ok: false, error: "Invalid product." };
    if (!alt.success) return { ok: false, error: alt.error.issues[0].message };
    if (!(file instanceof File)) return { ok: false, error: "Choose an image to upload." };

    const { data: product } = await supabase.from("products").select("slug, name").eq("id", productId.data).maybeSingle();
    if (!product) return { ok: false, error: "Product not found." };

    let image;
    try {
      image = await toWebp(file);
    } catch (error) {
      return { ok: false, error: error instanceof UploadError ? error.message : "Couldn't process that image." };
    }

    const path = `products/${product.slug}/${fileName(product.name)}`;
    const { error: uploadError } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(path, image.data, { contentType: "image/webp", cacheControl: "31536000", upsert: false });
    if (uploadError) return { ok: false, error: `Upload failed: ${uploadError.message}` };

    const { data: pub } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(path);
    const { data: last } = await supabase
      .from("product_images")
      .select("sort_order")
      .eq("product_id", productId.data)
      .order("sort_order", { ascending: false })
      .limit(1)
      .maybeSingle();
    const { data: row, error } = await supabase
      .from("product_images")
      .insert({
        product_id: productId.data,
        url: pub.publicUrl,
        storage_path: path,
        alt_text: alt.data,
        width: image.width,
        height: image.height,
        sort_order: (last?.sort_order ?? -1) + 1,
      })
      .select("id")
      .single();
    if (error) {
      await supabase.storage.from(STORAGE_BUCKET).remove([path]);
      return { ok: false, error: "Couldn't save the image." };
    }
    refreshPublic(CACHE_TAGS.catalog);
    return { ok: true, message: "Image uploaded.", data: { id: row.id, url: pub.publicUrl, width: image.width, height: image.height } };
  });
}

export async function updateImageAlt(id: string, altText: string): Promise<ActionResult> {
  return withAdmin(async ({ supabase }) => {
    const idOk = uuid.safeParse(id);
    const alt = altSchema.safeParse(sanitizeLine(altText));
    if (!idOk.success) return { ok: false, error: "Invalid image." };
    if (!alt.success) return { ok: false, error: alt.error.issues[0].message };
    const { error } = await supabase.from("product_images").update({ alt_text: alt.data }).eq("id", id);
    if (error) return { ok: false, error: "Couldn't save alt text." };
    refreshPublic(CACHE_TAGS.catalog);
    return { ok: true, message: "Alt text saved." };
  });
}

export async function deleteProductImage(id: string): Promise<ActionResult> {
  return withAdmin(async ({ supabase }) => {
    if (!uuid.safeParse(id).success) return { ok: false, error: "Invalid image." };
    const { data: image } = await supabase.from("product_images").select("storage_path").eq("id", id).maybeSingle();
    const { error } = await supabase.from("product_images").delete().eq("id", id);
    if (error) return { ok: false, error: "Couldn't delete the image." };
    if (image?.storage_path) {
      const { count } = await supabase
        .from("product_images")
        .select("id", { count: "exact", head: true })
        .eq("storage_path", image.storage_path);
      if (!count) await supabase.storage.from(STORAGE_BUCKET).remove([image.storage_path]);
    }
    refreshPublic(CACHE_TAGS.catalog);
    return { ok: true, message: "Image deleted." };
  });
}

export async function reorderProductImages(ids: string[]): Promise<ActionResult> {
  return withAdmin(async ({ supabase }) => {
    const parsed = idListSchema.safeParse(ids);
    if (!parsed.success) return { ok: false, error: "Invalid order." };
    const { error } = await supabase.rpc("reorder_product_images", { p_ids: parsed.data });
    if (error) return { ok: false, error: "Couldn't save the image order." };
    refreshPublic(CACHE_TAGS.catalog);
    return { ok: true };
  });
}

export async function uploadCategoryImage(formData: FormData): Promise<ActionResult<{ url: string }>> {
  return withAdmin(async ({ supabase }) => {
    const categoryId = uuid.safeParse(formData.get("categoryId"));
    const alt = altSchema.safeParse(sanitizeLine(String(formData.get("alt") ?? "")));
    const file = formData.get("file");
    if (!categoryId.success) return { ok: false, error: "Invalid category." };
    if (!alt.success) return { ok: false, error: alt.error.issues[0].message };
    if (!(file instanceof File)) return { ok: false, error: "Choose an image to upload." };

    const { data: category } = await supabase.from("categories").select("slug, name, image_url").eq("id", categoryId.data).maybeSingle();
    if (!category) return { ok: false, error: "Category not found." };

    let image;
    try {
      image = await toWebp(file);
    } catch (error) {
      return { ok: false, error: error instanceof UploadError ? error.message : "Couldn't process that image." };
    }
    const path = `categories/${fileName(category.name)}`;
    const { error: uploadError } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(path, image.data, { contentType: "image/webp", cacheControl: "31536000" });
    if (uploadError) return { ok: false, error: `Upload failed: ${uploadError.message}` };
    const { data: pub } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(path);

    const { error } = await supabase.from("categories").update({ image_url: pub.publicUrl, image_alt: alt.data }).eq("id", categoryId.data);
    if (error) return { ok: false, error: "Couldn't save the image." };

    // Remove the previous file if it lived in our bucket.
    const marker = `/object/public/${STORAGE_BUCKET}/`;
    if (category.image_url?.includes(marker)) {
      await supabase.storage.from(STORAGE_BUCKET).remove([category.image_url.split(marker)[1]]);
    }
    refreshPublic(CACHE_TAGS.catalog);
    return { ok: true, message: "Category image updated.", data: { url: pub.publicUrl } };
  });
}
