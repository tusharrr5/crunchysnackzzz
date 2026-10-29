import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PageHeader } from "@/components/admin/admin-shell";
import { CategoriesList } from "@/components/admin/categories-list";
import { loadCategories } from "@/lib/data/admin";
import { PageSkeleton } from "../page-skeleton";

export const metadata: Metadata = { title: "Categories" };

async function Categories() {
  const categories = await loadCategories();
  return (
    <CategoriesList
      initial={categories.map((c) => ({
        id: c.id,
        name: c.name,
        slug: c.slug,
        imageUrl: c.image_url,
        imageAlt: c.image_alt,
        productCount: c.product_count,
        hasMeta: Boolean(c.meta_description?.trim()),
      }))}
    />
  );
}

export default function CategoriesPage() {
  return (
    <>
      <PageHeader
        title="Categories"
        description="Each category gets its own page, intro text and SEO."
        actions={
          <Link href="/admin/categories/new" className="inline-flex min-h-11 items-center rounded-xl bg-ink px-4 text-sm font-bold text-cream">
            + Add category
          </Link>
        }
      />
      <Suspense fallback={<PageSkeleton />}>
        <Categories />
      </Suspense>
    </>
  );
}
