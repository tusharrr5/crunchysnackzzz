import "server-only";
import { requireAdmin } from "@/lib/auth/require-admin";
import type { CategoryRow, FaqRow, ProductImageRow, ProductRow, ProductVariantRow, SiteSettingsRow } from "@/lib/supabase/database.types";

/*
 * Uncached reads for the admin portal. Every loader re-checks admin access and
 * queries as the signed-in user, so RLS also applies (admins see drafts too).
 */

export type AdminProduct = ProductRow & {
  product_variants: Pick<ProductVariantRow, "id" | "weight_label" | "price" | "sort_order">[];
  product_images: Pick<ProductImageRow, "id" | "url" | "alt_text" | "sort_order" | "width" | "height">[];
};

export async function loadProducts(): Promise<AdminProduct[]> {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from("products")
    .select("*, product_variants(id, weight_label, price, sort_order), product_images(id, url, alt_text, sort_order, width, height)")
    .order("sort_order")
    .order("name");
  if (error) throw new Error(error.message);
  return (data as AdminProduct[]).map((p) => ({
    ...p,
    product_variants: [...p.product_variants].sort((a, b) => a.sort_order - b.sort_order),
    product_images: [...p.product_images].sort((a, b) => a.sort_order - b.sort_order),
  }));
}

export async function loadProduct(id: string): Promise<AdminProduct | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from("products")
    .select("*, product_variants(id, weight_label, price, sort_order), product_images(id, url, alt_text, sort_order, width, height)")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) return null;
  const p = data as AdminProduct;
  return {
    ...p,
    product_variants: [...p.product_variants].sort((a, b) => a.sort_order - b.sort_order),
    product_images: [...p.product_images].sort((a, b) => a.sort_order - b.sort_order),
  };
}

export async function loadCategories(): Promise<(CategoryRow & { product_count: number })[]> {
  const { supabase } = await requireAdmin();
  const [{ data, error }, { data: products }] = await Promise.all([
    supabase.from("categories").select("*").order("sort_order").order("name"),
    supabase.from("products").select("category_id"),
  ]);
  if (error) throw new Error(error.message);
  return data.map((c) => ({ ...c, product_count: (products ?? []).filter((p) => p.category_id === c.id).length }));
}

export async function loadCategory(id: string): Promise<CategoryRow | null> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase.from("categories").select("*").eq("id", id).maybeSingle();
  if (error) throw new Error(error.message);
  return data;
}

export async function loadFaqs(): Promise<FaqRow[]> {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase.from("faqs").select("*").order("sort_order");
  if (error) throw new Error(error.message);
  return data;
}

export async function loadSettings(): Promise<SiteSettingsRow> {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase.from("site_settings").select("*").eq("id", 1).single();
  if (error) throw new Error(error.message);
  return data;
}
