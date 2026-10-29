import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { OrderPanel } from "@/components/products/order-panel";
import { ProductGallery } from "@/components/products/product-gallery";
import { ProductGrid } from "@/components/products/product-grid";
import { JsonLd } from "@/components/seo/json-ld";
import { Breadcrumbs } from "@/components/site/breadcrumbs";
import { SectionHeading } from "@/components/site/section-heading";
import { VegMark } from "@/components/ui/veg-mark";
import {
  getCatalog,
  getProductBySlug,
  getRedirectTarget,
  getRelatedProducts,
  getSiteSettings,
  toCardData,
} from "@/lib/data/public";
import { formatPrice, orderNotice } from "@/lib/format";
import { productSchema } from "@/lib/jsonld";
import { pageMetadata } from "@/lib/metadata";
import { defaultProductDescription, defaultProductTitle } from "@/lib/seo-defaults";

const DEFAULT_STORAGE_TIP =
  "Store in an airtight container in a cool, dry place, away from direct sunlight. Close the pack tightly after opening to keep every bite crunchy.";

export async function generateStaticParams() {
  const { products } = await getCatalog();
  // ensureStatic requires at least one entry; unknown slugs still render on demand.
  return products.length ? products.map((p) => ({ slug: p.slug })) : [{ slug: "nachos" }];
}

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Snack not found", robots: { index: false } };
  return pageMetadata({
    title: product.metaTitle?.trim() || defaultProductTitle(product.name),
    description:
      product.metaDescription?.trim() ||
      defaultProductDescription({
        name: product.name,
        tagline: product.tagline,
        categorySlug: product.category.slug,
        categoryName: product.category.name,
      }),
    path: `/products/${product.slug}`,
    defaultImage: false,
  });
}

export default async function ProductPage({ params }: PageProps<"/products/[slug]">) {
  const { slug } = await params;
  const [product, settings] = await Promise.all([getProductBySlug(slug), getSiteSettings()]);

  if (!product) {
    const target = await getRedirectTarget(`/products/${slug}`);
    if (target) permanentRedirect(target);
    notFound();
  }

  const related = (await getRelatedProducts(product, 4)).map(toCardData);
  const pricedVariants = product.variants.filter((v) => typeof v.price === "number");
  const description = product.description?.split(/\n{2,}/).filter(Boolean) ?? [];

  return (
    <>
      <div className="container-page pt-5 sm:pt-8">
        <Breadcrumbs
          items={[
            { name: "Home", path: "/" },
            { name: product.category.name, path: `/category/${product.category.slug}` },
            { name: product.name, path: `/products/${product.slug}` },
          ]}
        />
      </div>

      <section className="container-page grid gap-8 pt-4 pb-14 lg:grid-cols-2 lg:gap-12" aria-labelledby="product-title">
        <ProductGallery images={product.images} productName={product.name} />

        <div>
          <Link
            href={`/category/${product.category.slug}`}
            className="inline-flex min-h-11 items-center rounded-full bg-teal px-4 text-sm font-bold sticker-sm"
          >
            {product.category.name}
          </Link>
          <h1 id="product-title" className="mt-4 text-[2.8rem] leading-[0.95] uppercase sm:text-6xl">
            {product.name}
          </h1>
          {product.tagline && <p className="mt-3 text-xl font-semibold text-pink-ink">{product.tagline}</p>}

          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-semibold">
            <span className="flex items-center gap-2">
              <VegMark isVeg={product.isVeg} /> {product.isVeg ? "Vegetarian" : "Non-vegetarian"}
            </span>
            <span className={`flex items-center gap-2 ${product.inStock ? "text-veg" : "text-danger"}`}>
              <span aria-hidden className={`size-2.5 rounded-full ${product.inStock ? "bg-veg" : "bg-danger"}`} />
              {product.inStock ? "Made fresh to order" : "Currently unavailable"}
            </span>
          </div>
          <ul className="mt-3 flex flex-wrap gap-2 text-xs font-bold" aria-label="Product highlights">
            <li className="rounded-full bg-teal-soft px-3 py-1.5 text-teal-ink">🏠 Homemade</li>
            <li className="rounded-full bg-mustard-soft px-3 py-1.5">🚫 No palm oil</li>
          </ul>

          {product.variants.length > 0 && (
            <dl className="mt-5 flex flex-wrap gap-2 text-sm" aria-label="Prices by pack size">
              {product.variants.map((v) => (
                <div key={v.id} className="rounded-full bg-peach px-3 py-1.5">
                  <dt className="inline font-bold">{v.weightLabel}: </dt>
                  <dd className="inline">{formatPrice(v.price)}</dd>
                </div>
              ))}
            </dl>
          )}

          <div className="mt-6">
            <OrderPanel
              productName={product.name}
              slug={product.slug}
              image={product.images[0]?.url ?? null}
              variants={product.variants}
              inStock={product.inStock}
              whatsappNumber={settings.whatsappNumber}
              notice={orderNotice(settings.orderLeadDays)}
            />
          </div>
          {pricedVariants.length === 0 && (
            <p className="mt-3 text-sm text-muted">Prices are shared on WhatsApp — message us for today&apos;s rates.</p>
          )}
        </div>
      </section>

      <section className="mx-3 rounded-[32px] sm:mx-4 sm:rounded-[44px] bg-peach py-14" aria-labelledby="about-product">
        <div className="container-page grid gap-10 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <h2 id="about-product" className="text-3xl font-extrabold sm:text-4xl">
              About our {product.name}
            </h2>
            <div className="mt-4 space-y-4 text-lg text-muted">
              {description.length ? description.map((p) => <p key={p}>{p}</p>) : <p>{product.tagline}</p>}
            </div>
            {product.tags.length > 0 && (
              <ul className="mt-6 flex flex-wrap gap-2" aria-label="Tags">
                {product.tags.map((tag) => (
                  <li key={tag} className="rounded-full bg-white px-3 py-1 text-sm font-semibold sticker-sm">
                    #{tag}
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="rounded-3xl bg-white p-6 sticker">
            <h2 className="text-2xl font-extrabold">Ingredients, shelf life &amp; storage</h2>
            <dl className="mt-4 space-y-4">
              <div>
                <dt className="font-bold">Ingredients</dt>
                <dd className="text-muted">{product.ingredients || "Ingredient details coming soon — ask us on WhatsApp."}</dd>
              </div>
              <div>
                <dt className="font-bold">Shelf life</dt>
                <dd className="text-muted">{product.shelfLife || "Ask us on WhatsApp for the best-before date of your pack."}</dd>
              </div>
              <div>
                <dt className="font-bold">Storage tips</dt>
                <dd className="text-muted">{product.storageTips || DEFAULT_STORAGE_TIP}</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="py-16" aria-labelledby="related-title">
          <div className="container-page">
            <SectionHeading
              id="related-title"
              title="You may also like"
              intro={
                <>
                  More from our{" "}
                  <Link href={`/category/${product.category.slug}`} className="font-bold text-pink-ink underline underline-offset-4">
                    homemade {product.category.name.toLowerCase()} range
                  </Link>
                  .
                </>
              }
              snack="nacho"
            />
            <ProductGrid products={related} whatsappNumber={settings.whatsappNumber} />
          </div>
        </section>
      )}

      <JsonLd data={productSchema(product)} />
    </>
  );
}
