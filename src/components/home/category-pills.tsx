import Link from "next/link";
import { SnackIcon } from "@/components/snacks/snack-icon";
import type { Category } from "@/lib/data/types";

const TINTS = ["bg-mustard", "bg-teal-soft", "bg-pink-soft", "bg-peach"];

/** Category links as big colourful pills with product counts (reference style). */
export function CategoryPills({ categories, counts, total }: { categories: Category[]; counts: Record<string, number>; total: number }) {
  return (
    <section aria-labelledby="categories-title" className="py-14 sm:py-20">
      <div className="container-page grid items-center gap-8 lg:grid-cols-[1fr_1.15fr] lg:gap-12">
        <div data-reveal>
          <h2 id="categories-title" className="text-[2.6rem] leading-[0.92] uppercase sm:text-6xl">
            Snacks we make fresh to order
            <SnackIcon kind="chakli" className="ml-3 inline-block size-12 -translate-y-1 align-middle sm:size-16" />
          </h2>
          <p className="mt-4 max-w-md text-lg text-muted">
            Namkeen, mathri and festive sweets — pick a category and order your favourites on WhatsApp.
          </p>
        </div>
        <ul className="flex flex-wrap gap-3 sm:gap-4" data-reveal>
          {categories.map((c, i) => (
            <li key={c.id}>
              <Link
                href={`/category/${c.slug}`}
                className={`inline-flex min-h-16 items-center gap-4 rounded-full pr-3 pl-7 font-display text-[1.7rem] tracking-wide uppercase shadow-[var(--shadow-sticker-sm)] press sm:min-h-20 sm:text-4xl ${TINTS[i % TINTS.length]}`}
              >
                {c.name}
                <span className="inline-flex min-w-11 items-center justify-center rounded-full bg-ink px-3 py-1 text-xl text-cream sm:text-2xl">
                  {counts[c.slug] ?? 0}
                </span>
              </Link>
            </li>
          ))}
          <li>
            <Link
              href="/products"
              className="inline-flex min-h-16 items-center gap-4 rounded-full bg-white pr-3 pl-7 font-display text-[1.7rem] tracking-wide uppercase shadow-[var(--shadow-sticker-sm)] ring-1 ring-ink/10 press sm:min-h-20 sm:text-4xl"
            >
              All snacks
              <span className="inline-flex min-w-11 items-center justify-center rounded-full bg-pink px-3 py-1 text-xl text-ink sm:text-2xl">
                {total}
              </span>
            </Link>
          </li>
        </ul>
      </div>
    </section>
  );
}
