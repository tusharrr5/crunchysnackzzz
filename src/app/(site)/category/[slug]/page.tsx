import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { WhatsAppIcon } from "@/components/icons";
import { ProductGrid } from "@/components/products/product-grid";
import { Breadcrumbs } from "@/components/site/breadcrumbs";
import { SectionHeading, SnackSlot } from "@/components/site/section-heading";
import type { SnackKind } from "@/components/snacks/snack-kinds";
import { buttonClasses } from "@/components/ui/button";
import { getCatalog, getCategoryBySlug, getRedirectTarget, getSiteSettings, toCardData } from "@/lib/data/public";
import { pageMetadata } from "@/lib/metadata";
import { defaultCategoryDescription, defaultCategoryTitle } from "@/lib/seo-defaults";
import { BULK_ORDER_MESSAGE, whatsappLink } from "@/lib/whatsapp";

const HEADINGS: Record<string, string> = { sweets: "Homemade Indian Sweets" };
const SNACKS: Record<string, SnackKind> = { namkeen: "nacho", mathri: "mathri", sweets: "laddu" };

export async function generateStaticParams() {
  const { categories } = await getCatalog();
  return categories.length ? categories.map((c) => ({ slug: c.slug })) : [{ slug: "namkeen" }];
}

export async function generateMetadata({ params }: PageProps<"/category/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) return { title: "Category not found", robots: { index: false } };
  return pageMetadata({
    title: category.metaTitle?.trim() || defaultCategoryTitle(category.name),
    description: category.metaDescription?.trim() || defaultCategoryDescription(category.name, category.intro),
    path: `/category/${category.slug}`,
    defaultImage: false,
  });
}

export default async function CategoryPage({ params }: PageProps<"/category/[slug]">) {
  const { slug } = await params;
  const [category, catalog, settings] = await Promise.all([getCategoryBySlug(slug), getCatalog(), getSiteSettings()]);

  if (!category) {
    const target = await getRedirectTarget(`/category/${slug}`);
    if (target) permanentRedirect(target);
    notFound();
  }

  const products = catalog.products.filter((p) => p.category.id === category.id).map(toCardData);
  const others = catalog.categories.filter((c) => c.id !== category.id);
  const heading = HEADINGS[category.slug] ?? `Homemade ${category.name}`;

  return (
    <>
      <section className="relative mx-3 mt-4 max-w-7xl overflow-hidden rounded-[32px] bg-hero text-hero-fg shadow-[var(--shadow-sticker)] sm:mx-4 sm:mt-6 sm:rounded-[44px] min-[1312px]:mx-auto" aria-labelledby="category-title">
        <div className="bg-dots pointer-events-none absolute inset-0 opacity-60" aria-hidden />
        <div className="container-page relative grid items-center gap-8 pt-5 pb-12 md:grid-cols-[1.3fr_1fr]">
          <div>
            <Breadcrumbs
              items={[
                { name: "Home", path: "/" },
                { name: category.name, path: `/category/${category.slug}` },
              ]}
            />
            <div className="mt-4 flex items-center gap-3">
              <h1 id="category-title" className="text-[2.6rem] leading-[0.95] uppercase sm:text-6xl lg:text-7xl">
                {heading}
              </h1>
              <SnackSlot kind={SNACKS[category.slug] ?? "nacho"} className="size-14 sm:size-20" />
            </div>
            {category.intro && <p className="mt-5 max-w-2xl text-lg sm:text-xl">{category.intro}</p>}
            <p className="mt-4 font-semibold">
              {products.length} {products.length === 1 ? "product" : "products"} · Order on WhatsApp for pickup or delivery
            </p>
          </div>
          {category.imageUrl && (
            <div className="relative hidden aspect-square w-full max-w-sm justify-self-end overflow-hidden rounded-[2rem] sticker md:block">
              <Image
                src={category.imageUrl}
                alt={category.imageAlt ?? `${category.name} from Crunchy Snackzzz`}
                fill
                sizes="384px"
                className="object-cover"
              />
            </div>
          )}
        </div>
      </section>

      <section className="py-14" aria-labelledby="category-products">
        <div className="container-page">
          <h2 id="category-products" className="sr-only">
            {category.name} products
          </h2>
          <ProductGrid products={products} whatsappNumber={settings.whatsappNumber} />
        </div>
      </section>

      <section className="mx-3 rounded-[32px] sm:mx-4 sm:rounded-[44px] bg-peach py-14" aria-labelledby="explore-more">
        <div className="container-page">
          <SectionHeading id="explore-more" title="Explore more from Crunchy Snackzzz" snack="chakli" />
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {others.map((c) => (
              <li key={c.id}>
                <Link
                  href={`/category/${c.slug}`}
                  className="flex min-h-16 items-center justify-between rounded-2xl bg-white px-5 py-4 font-display text-xl font-bold sticker press"
                >
                  {c.name} <span aria-hidden>→</span>
                </Link>
              </li>
            ))}
            <li>
              <Link
                href="/products"
                className="flex min-h-16 items-center justify-between rounded-2xl bg-mustard px-5 py-4 font-display text-xl font-bold sticker press"
              >
                All snacks &amp; sweets <span aria-hidden>→</span>
              </Link>
            </li>
          </ul>
          <div className="mt-10 rounded-3xl bg-white p-6 sticker sm:flex sm:items-center sm:justify-between sm:gap-6">
            <p className="font-display text-2xl font-bold">Planning a party or festive order?</p>
            <a
              href={whatsappLink(settings.whatsappNumber, BULK_ORDER_MESSAGE)}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClasses("whatsapp", "md", "mt-4 sm:mt-0")}
            >
              <WhatsAppIcon size={20} /> Ask about bulk orders
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
