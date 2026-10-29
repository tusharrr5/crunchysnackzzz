import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/admin/admin-shell";
import { CategoryForm } from "@/components/admin/category-form";
import { SITE_URL } from "@/lib/env";

export const metadata: Metadata = { title: "New category" };

export default function NewCategoryPage() {
  return (
    <>
      <PageHeader
        title="New category"
        description={
          <Link href="/admin/categories" className="font-semibold underline-offset-4 hover:underline">
            ← All categories
          </Link>
        }
      />
      <CategoryForm
        categoryId={null}
        imageUrl={null}
        siteUrl={SITE_URL}
        defaults={{ name: "", slug: "", intro: "", imageAlt: "", metaTitle: "", metaDescription: "" }}
      />
    </>
  );
}
