import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { SnackIcon } from "@/components/snacks/snack-icon";
import { buttonClasses } from "@/components/ui/button";
import { getCatalog, getSiteSettings } from "@/lib/data/public";

export const metadata: Metadata = {
  title: { absolute: "Page not found | Crunchy Snackzzz" },
  robots: { index: false, follow: true },
};

export default async function NotFound() {
  const [settings, { categories, products }] = await Promise.all([getSiteSettings(), getCatalog()]);
  const popular = products.filter((p) => p.isFeatured).slice(0, 4);

  return (
    <>
      <SiteHeader settings={settings} categories={categories} />
      <main id="main" className="flex-1 bg-hero py-16 text-hero-fg sm:py-24">
        <div className="container-page max-w-3xl text-center">
          <SnackIcon kind="nacho" className="mx-auto size-24 -rotate-12 motion-safe:animate-wiggle" />
          <p className="mt-6 font-display text-7xl font-extrabold">404</p>
          <h1 className="mt-2 text-3xl font-extrabold sm:text-5xl">Oops! This snack has gone missing</h1>
          <p className="mx-auto mt-4 max-w-xl text-lg">
            The page you&apos;re looking for may have moved or been eaten. Try one of our crunchy categories instead.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/products" className={buttonClasses("mustard", "lg")}>
              Browse all snacks
            </Link>
            <Link href="/" className={buttonClasses("outline", "lg")}>
              Back to home
            </Link>
          </div>
          <nav aria-label="Categories" className="mt-10">
            <ul className="flex flex-wrap justify-center gap-2">
              {categories.map((c) => (
                <li key={c.id}>
                  <Link href={`/category/${c.slug}`} className="inline-flex min-h-11 items-center rounded-full bg-cream px-5 font-bold text-ink sticker-sm">
                    {c.name}
                  </Link>
                </li>
              ))}
              {popular.map((p) => (
                <li key={p.id}>
                  <Link href={`/products/${p.slug}`} className="inline-flex min-h-11 items-center rounded-full bg-white px-5 font-semibold text-ink sticker-sm">
                    {p.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </main>
      <SiteFooter settings={settings} categories={categories} />
    </>
  );
}
