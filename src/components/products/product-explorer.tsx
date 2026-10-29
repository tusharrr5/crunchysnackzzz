"use client";

import { useDeferredValue, useEffect, useId, useMemo, useState } from "react";
import { SearchIcon } from "@/components/icons";
import type { ProductCardData } from "@/lib/data/types";
import { ProductCard } from "./product-card";

type SortKey = "featured" | "name-asc" | "name-desc" | "price-asc" | "price-desc";

const SORTS: { value: SortKey; label: string }[] = [
  { value: "featured", label: "Our picks" },
  { value: "name-asc", label: "Name: A to Z" },
  { value: "name-desc", label: "Name: Z to A" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
];

interface Props {
  products: ProductCardData[];
  categories: { slug: string; name: string }[];
  whatsappNumber: string;
}

/**
 * Search, filter chips and sorting. The full product list is server-rendered,
 * so crawlers and no-JS visitors see every product and link; filtering is a
 * client-side enhancement. State is mirrored to the URL with replaceState
 * (no router, so the static page stays static).
 */
export function ProductExplorer({ products, categories, whatsappNumber }: Props) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>("all");
  const [sort, setSort] = useState<SortKey>("featured");
  const deferredQuery = useDeferredValue(query);
  const searchId = useId();
  const sortId = useId();

  // Read initial filters from the URL (e.g. /products?category=mathri) after hydration.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const q = params.get("q");
    const c = params.get("category");
    const s = params.get("sort") as SortKey | null;
    /* eslint-disable react-hooks/set-state-in-effect -- one-time sync from the URL */
    if (q) setQuery(q.slice(0, 60));
    if (c && categories.some((cat) => cat.slug === c)) setCategory(c);
    if (s && SORTS.some((o) => o.value === s)) setSort(s);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [categories]);

  useEffect(() => {
    const params = new URLSearchParams();
    if (deferredQuery.trim()) params.set("q", deferredQuery.trim());
    if (category !== "all") params.set("category", category);
    if (sort !== "featured") params.set("sort", sort);
    const qs = params.toString();
    const url = `${window.location.pathname}${qs ? `?${qs}` : ""}${window.location.hash}`;
    if (url !== `${window.location.pathname}${window.location.search}${window.location.hash}`) {
      window.history.replaceState(window.history.state, "", url);
    }
  }, [deferredQuery, category, sort]);

  const visible = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    const filtered = products.filter((p) => {
      if (category !== "all" && p.categorySlug !== category) return false;
      if (!q) return true;
      return [p.name, p.tagline ?? "", p.categoryName].some((field) => field.toLowerCase().includes(q));
    });
    const priceOf = (p: ProductCardData, fallback: number) => p.minPrice ?? fallback;
    return [...filtered].sort((a, b) => {
      switch (sort) {
        case "name-asc":
          return a.name.localeCompare(b.name);
        case "name-desc":
          return b.name.localeCompare(a.name);
        case "price-asc":
          return priceOf(a, Number.MAX_SAFE_INTEGER) - priceOf(b, Number.MAX_SAFE_INTEGER);
        case "price-desc":
          return priceOf(b, -1) - priceOf(a, -1);
        default:
          return a.sortOrder - b.sortOrder;
      }
    });
  }, [products, deferredQuery, category, sort]);

  const chips = [{ slug: "all", name: "All" }, ...categories];

  return (
    <div>
      <div className="flex flex-col gap-4 rounded-[28px] bg-white p-4 sticker sm:p-5 lg:flex-row lg:items-end">
        <div className="flex-1">
          <label htmlFor={searchId} className="mb-1.5 block text-sm font-bold">
            Search snacks &amp; sweets
          </label>
          <div className="relative">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted" />
            <input
              id={searchId}
              type="search"
              inputMode="search"
              autoComplete="off"
              placeholder="Try “chakli” or “laddu”"
              value={query}
              maxLength={60}
              onChange={(e) => setQuery(e.target.value)}
              className="min-h-12 w-full rounded-full border-2 border-ink/10 bg-cream pr-4 pl-11 text-base placeholder:text-muted/70"
            />
          </div>
        </div>
        <div>
          <label htmlFor={sortId} className="mb-1.5 block text-sm font-bold">
            Sort by
          </label>
          <select
            id={sortId}
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            className="min-h-12 w-full rounded-full border-2 border-ink/10 bg-cream px-4 text-base font-semibold lg:w-56"
          >
            {SORTS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="no-scrollbar -mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-2" role="group" aria-label="Filter by category">
        {chips.map((chip) => {
          const active = category === chip.slug;
          return (
            <button
              key={chip.slug}
              type="button"
              aria-pressed={active}
              onClick={() => setCategory(chip.slug)}
              className={`min-h-11 shrink-0 rounded-full px-5 font-display text-lg tracking-wide uppercase transition-colors ${
                active ? "bg-ink text-cream" : "bg-white text-ink shadow-[var(--shadow-sticker-sm)] hover:bg-mustard-soft"
              }`}
            >
              {chip.name}
            </button>
          );
        })}
      </div>

      <p className="mt-3 text-sm text-muted" aria-live="polite">
        Showing {visible.length} of {products.length} products
      </p>

      {visible.length > 0 ? (
        <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
          {visible.map((product) => (
            <li key={product.id}>
              <ProductCard product={product} whatsappNumber={whatsappNumber} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-6 rounded-3xl border-2 border-dashed border-ink/40 bg-white/60 p-10 text-center">
          <p className="font-display text-2xl font-bold">No snacks match “{deferredQuery}”</p>
          <p className="mt-2 text-muted">Try another name, or browse every category.</p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setCategory("all");
            }}
            className="mt-5 min-h-11 rounded-full bg-mustard px-6 font-bold sticker-sm"
          >
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
}
