import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PageHeader } from "@/components/admin/admin-shell";
import { CategoryForm } from "@/components/admin/category-form";
import { loadCategory } from "@/lib/data/admin";
import { SITE_URL } from "@/lib/env";
import { PageSkeleton } from "../../page-skeleton";

export const metadata: Metadata = { title: "Edit category" };

async function EditCategory({ params }: { params: PageProps<"/admin/categories/[id]">["params"] }) {
  const { id } = await params;
  const category = await loadCategory(id);
  if (!category) notFound();
  return (
    <>
      <PageHeader
        title={category.name}
        description={
          <Link href="/admin/categories" className="font-semibold underline-offset-4 hover:underline">
            ← All categories
          </Link>
        }
      />
      <CategoryForm
        key={category.updated_at}
        categoryId={category.id}
        imageUrl={category.image_url}
        siteUrl={SITE_URL}
        defaults={{
          name: category.name,
          slug: category.slug,
          intro: category.intro ?? "",
          imageAlt: category.image_alt ?? "",
          metaTitle: category.meta_title ?? "",
          metaDescription: category.meta_description ?? "",
        }}
      />
    </>
  );
}

export default function EditCategoryPage(props: PageProps<"/admin/categories/[id]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <EditCategory params={props.params} />
    </Suspense>
  );
}
