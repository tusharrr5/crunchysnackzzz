import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PageHeader } from "@/components/admin/admin-shell";
import { ImageManager } from "@/components/admin/image-manager";
import { ProductForm } from "@/components/admin/product-form";
import { Badge } from "@/components/admin/ui";
import { loadCategories, loadProduct } from "@/lib/data/admin";
import { SITE_URL } from "@/lib/env";
import type { ProductFormValues } from "@/lib/validation/admin";
import { PageSkeleton } from "../../page-skeleton";

export const metadata: Metadata = { title: "Edit product" };

async function EditProduct({ params }: { params: PageProps<"/admin/products/[id]">["params"] }) {
  const { id } = await params;
  const [product, categories] = await Promise.all([loadProduct(id), loadCategories()]);
  if (!product) notFound();

  const defaults: ProductFormValues = {
    name: product.name,
    slug: product.slug,
    categoryId: product.category_id,
    tagline: product.tagline ?? "",
    description: product.description ?? "",
    ingredients: product.ingredients ?? "",
    shelfLife: product.shelf_life ?? "",
    storageTips: product.storage_tips ?? "",
    tags: product.tags.join(", "),
    isVeg: product.is_veg,
    isFeatured: product.is_featured,
    inStock: product.in_stock,
    isPublished: product.is_published,
    metaTitle: product.meta_title ?? "",
    metaDescription: product.meta_description ?? "",
    variants: product.product_variants.map((v) => ({ id: v.id, weightLabel: v.weight_label, price: v.price === null ? "" : String(v.price) })),
  };

  return (
    <>
      <PageHeader
        title={product.name}
        description={
          <span className="flex flex-wrap items-center gap-2">
            <Link href="/admin/products" className="font-semibold underline-offset-4 hover:underline">
              ← All products
            </Link>
            <Badge tone={product.is_published ? "good" : "warn"}>{product.is_published ? "Published" : "Draft"}</Badge>
            {!product.in_stock && <Badge tone="bad">Unavailable</Badge>}
          </span>
        }
      />
      <div className="grid gap-6">
        <ImageManager
          productId={product.id}
          productName={product.name}
          initial={product.product_images.map((i) => ({ id: i.id, url: i.url, alt: i.alt_text }))}
        />
        <ProductForm
          key={product.updated_at}
          productId={product.id}
          defaults={defaults}
          categories={categories.map((c) => ({ id: c.id, name: c.name, slug: c.slug }))}
          siteUrl={SITE_URL}
        />
      </div>
    </>
  );
}

export default function EditProductPage(props: PageProps<"/admin/products/[id]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <EditProduct params={props.params} />
    </Suspense>
  );
}
