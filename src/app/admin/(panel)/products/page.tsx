import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PageHeader } from "@/components/admin/admin-shell";
import { ProductsTable } from "@/components/admin/products-table";
import { loadCategories, loadProducts } from "@/lib/data/admin";
import { PageSkeleton } from "../page-skeleton";

export const metadata: Metadata = { title: "Products" };

async function Products() {
  const [products, categories] = await Promise.all([loadProducts(), loadCategories()]);
  const categoryName = new Map(categories.map((c) => [c.id, c.name]));
  const rows = products.map((p) => ({
    id: p.id,
    name: p.name,
    slug: p.slug,
    category: categoryName.get(p.category_id) ?? "—",
    image: p.product_images[0] ? { url: p.product_images[0].url, alt: p.product_images[0].alt_text } : null,
    prices: p.product_variants.map((v) => v.price),
    isPublished: p.is_published,
    isFeatured: p.is_featured,
    inStock: p.in_stock,
  }));
  return <ProductsTable initial={rows} />;
}

export default function ProductsPage() {
  return (
    <>
      <PageHeader
        title="Products"
        description="Add, edit, reorder and publish your snacks and sweets."
        actions={
          <Link href="/admin/products/new" className="inline-flex min-h-11 items-center rounded-xl bg-ink px-4 text-sm font-bold text-cream">
            + Add product
          </Link>
        }
      />
      <Suspense fallback={<PageSkeleton />}>
        <Products />
      </Suspense>
    </>
  );
}
