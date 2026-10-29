import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PageHeader } from "@/components/admin/admin-shell";
import { Badge, Card } from "@/components/admin/ui";
import { loadCategories, loadProducts, loadSettings } from "@/lib/data/admin";
import { PageSkeleton } from "./page-skeleton";

export const metadata: Metadata = { title: "Dashboard" };

interface Issue {
  href: string;
  name: string;
  problems: string[];
}

async function Dashboard() {
  const [products, categories, settings] = await Promise.all([loadProducts(), loadCategories(), loadSettings()]);

  const published = products.filter((p) => p.is_published).length;
  const outOfStock = products.filter((p) => !p.in_stock);
  const featured = products.filter((p) => p.is_featured).length;

  const productIssues: Issue[] = products
    .map((p) => {
      const problems: string[] = [];
      if (!p.meta_description?.trim()) problems.push("Missing meta description");
      if (!p.product_images.length) problems.push("No images");
      else if (p.product_images.some((i) => !i.alt_text.trim())) problems.push("Image missing alt text");
      if (!p.product_variants.length) problems.push("No pack sizes");
      else if (p.product_variants.some((v) => v.price === null)) problems.push("Missing price");
      if (!p.ingredients?.trim()) problems.push("No ingredients");
      if (!p.shelf_life?.trim()) problems.push("No shelf life");
      return { href: `/admin/products/${p.id}`, name: p.name, problems };
    })
    .filter((i) => i.problems.length);

  const categoryIssues: Issue[] = categories
    .map((c) => {
      const problems: string[] = [];
      if (!c.meta_description?.trim()) problems.push("Missing meta description");
      if (!c.intro?.trim()) problems.push("Missing intro text");
      if (c.image_url && !c.image_alt?.trim()) problems.push("Image missing alt text");
      return { href: `/admin/categories/${c.id}`, name: c.name, problems };
    })
    .filter((i) => i.problems.length);

  const siteIssues: string[] = [];
  if (!settings.instagram_url) siteIssues.push("Instagram link not set");
  if (!(Array.isArray(settings.opening_hours) && settings.opening_hours.length)) siteIssues.push("Opening hours not set");
  if (settings.latitude === null || settings.longitude === null) siteIssues.push("Map coordinates not set");
  if (!settings.google_site_verification) siteIssues.push("Google Search Console code not set");
  if (!settings.postal_code) siteIssues.push("PIN code not set");

  const stats = [
    { label: "Products", value: products.length, note: `${published} published`, href: "/admin/products" },
    { label: "Unavailable", value: outOfStock.length, note: outOfStock.slice(0, 2).map((p) => p.name).join(", ") || "All available to order", href: "/admin/products" },
    { label: "Featured", value: featured, note: "Shown on the home page", href: "/admin/products" },
    { label: "SEO to-dos", value: productIssues.length + categoryIssues.length + siteIssues.length, note: "Items needing attention", href: "#seo" },
  ];

  return (
    <>
      <PageHeader
        title="Dashboard"
        description="Your shop at a glance."
        actions={
          <Link href="/admin/products/new" className="inline-flex min-h-11 items-center rounded-xl bg-ink px-4 text-sm font-bold text-cream">
            + Add product
          </Link>
        }
      />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="rounded-2xl border-2 border-ink/10 bg-white p-4 transition-colors hover:border-ink/30">
            <p className="text-sm font-bold text-muted">{s.label}</p>
            <p className="font-display text-4xl font-extrabold">{s.value}</p>
            <p className="truncate text-xs text-muted">{s.note}</p>
          </Link>
        ))}
      </div>

      <div id="seo" className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <Card title="SEO health" description="Fix these to help Google show your products for searches in Katni.">
          {productIssues.length + categoryIssues.length === 0 ? (
            <p className="rounded-xl bg-teal-soft p-4 font-semibold">🎉 Every product and category has its SEO basics covered.</p>
          ) : (
            <ul className="divide-y divide-ink/10">
              {[...productIssues, ...categoryIssues].map((issue) => (
                <li key={issue.href} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <div>
                    <p className="font-bold">{issue.name}</p>
                    <div className="mt-1 flex flex-wrap gap-1.5">
                      {issue.problems.map((p) => (
                        <Badge key={p} tone={p.includes("price") || p.includes("meta") || p.includes("alt") ? "bad" : "warn"}>
                          {p}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <Link href={issue.href} className="inline-flex min-h-11 items-center rounded-xl px-3 text-sm font-bold text-pink-ink hover:bg-pink-soft">
                    Fix →
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card title="Site details" description="Used in Google's business info and the footer.">
          {siteIssues.length ? (
            <ul className="grid gap-2">
              {siteIssues.map((s) => (
                <li key={s} className="flex items-center gap-2 text-sm">
                  <Badge tone="warn">To do</Badge> {s}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm font-semibold">All set ✓</p>
          )}
          <Link href="/admin/settings" className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-ink/5 px-4 text-sm font-bold">
            Open settings
          </Link>
        </Card>
      </div>
    </>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Dashboard />
    </Suspense>
  );
}
