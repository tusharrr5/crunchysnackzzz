import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PageHeader } from "@/components/admin/admin-shell";
import { ProductForm } from "@/components/admin/product-form";
import { loadCategories } from "@/lib/data/admin";
import { SITE_URL } from "@/lib/env";
import { PageSkeleton } from "../../page-skeleton";

export const metadata: Metadata = { title: "New product" };

async function NewProduct() {
  const categories = await loadCategories();
  return (
    <ProductForm
      productId={null}
      categories={categories.map((c) => ({ id: c.id, name: c.name, slug: c.slug }))}
      siteUrl={SITE_URL}
      defaults={{
        name: "",
        slug: "",
        categoryId: categories[0]?.id ?? "",
        tagline: "",
        description: "",
        ingredients: "",
        shelfLife: "",
        storageTips: "",
        tags: "",
        isVeg: true,
        isFeatured: false,
        inStock: true,
        isPublished: false,
        metaTitle: "",
        metaDescription: "",
        variants: [
          { id: "", weightLabel: "500g", price: "" },
          { id: "", weightLabel: "1kg", price: "" },
        ],
      }}
    />
  );
}

export default function NewProductPage() {
  return (
    <>
      <PageHeader
        title="New product"
        description={
          <Link href="/admin/products" className="font-semibold underline-offset-4 hover:underline">
            ← All products · Save first, then add photos.
          </Link>
        }
      />
      <Suspense fallback={<PageSkeleton />}>
        <NewProduct />
      </Suspense>
    </>
  );
}
