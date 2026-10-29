import type { Metadata } from "next";
import Link from "next/link";
import { ProductExplorer } from "@/components/products/product-explorer";
import { Breadcrumbs } from "@/components/site/breadcrumbs";
import { SnackSlot } from "@/components/site/section-heading";
import { getCatalog, getSiteSettings, toCardData } from "@/lib/data/public";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Buy Namkeen Online in Katni | Crunchy Snackzzz",
  description:
    "Browse every namkeen, mathri and Indian sweet from Crunchy Snackzzz in Katni. Search, compare pack sizes and order online on WhatsApp in seconds.",
  path: "/products",
});

export default async function ProductsPage() {
  const [{ products, categories }, settings] = await Promise.all([getCatalog(), getSiteSettings()]);

  return (
    <>
      <section className="relative mx-3 mt-4 max-w-7xl overflow-hidden rounded-[32px] bg-hero text-hero-fg shadow-[var(--shadow-sticker)] sm:mx-4 sm:mt-6 sm:rounded-[44px] min-[1312px]:mx-auto" aria-labelledby="products-title">
        <div className="bg-dots pointer-events-none absolute inset-0 opacity-60" aria-hidden />
        <div className="container-page relative pt-5 pb-12">
          <Breadcrumbs
            items={[
              { name: "Home", path: "/" },
              { name: "All products", path: "/products" },
            ]}
          />
          <div className="mt-4 flex items-center gap-3">
            <h1 id="products-title" className="text-[2.6rem] leading-[0.95] uppercase sm:text-6xl lg:text-7xl">
              Homemade Namkeen, Mathri &amp; Sweets
            </h1>
            <SnackSlot kind="chakli" className="hidden size-20 sm:inline-block" />
          </div>
          <p className="mt-5 max-w-3xl text-lg sm:text-xl">
            Buy namkeen online with Crunchy Snackzzz. Explore our full menu of homemade snacks, flaky mathri and festive
            Indian sweets — made fresh to order with no palm oil — then tap to order on WhatsApp for pickup or delivery.
          </p>
          <nav aria-label="Categories" className="mt-6 flex flex-wrap gap-2">
            {categories.map((c) => (
              <Link
                key={c.id}
                href={`/category/${c.slug}`}
                className="inline-flex min-h-11 items-center rounded-full bg-cream px-5 font-bold text-ink sticker-sm press"
              >
                {c.name}
              </Link>
            ))}
          </nav>
        </div>
      </section>

      <section className="py-12" aria-labelledby="all-products-title">
        <div className="container-page">
          <h2 id="all-products-title" className="sr-only">
            All products
          </h2>
          <ProductExplorer
            products={products.map(toCardData)}
            categories={categories.map((c) => ({ slug: c.slug, name: c.name }))}
            whatsappNumber={settings.whatsappNumber}
          />
        </div>
      </section>
    </>
  );
}
