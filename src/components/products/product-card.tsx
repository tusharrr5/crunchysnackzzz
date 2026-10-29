"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { AddToCartButton } from "@/components/cart/add-to-cart-button";
import { ArrowRightIcon } from "@/components/icons";
import { VegMark } from "@/components/ui/veg-mark";
import { isBestSeller } from "@/lib/best-sellers";
import type { ProductCardData } from "@/lib/data/types";
import { formatPrice } from "@/lib/format";
import { defaultVariantIndex } from "@/lib/variants";

export const PRODUCT_CARD_SIZES = "(min-width: 1280px) 290px, (min-width: 1024px) 24vw, (min-width: 640px) 32vw, 48vw";

interface Props {
  product: ProductCardData;
  /** Kept for callers; ordering now goes through the cart. */
  whatsappNumber?: string;
  headingLevel?: "h3" | "h2";
}

export function ProductCard({ product, headingLevel: Heading = "h3" }: Props) {
  const href = `/products/${product.slug}`;
  const [picked, setPicked] = useState(() => defaultVariantIndex(product.variants.map((v) => v.label)));
  const variant = product.variants[picked] ?? product.variants[0] ?? null;
  const hasPrice = typeof variant?.price === "number";
  const bestSeller = isBestSeller(product.slug);

  return (
    <article className="group relative flex h-full flex-col rounded-[26px] bg-white p-2 shadow-[var(--shadow-sticker)] ring-1 ring-ink/5 transition-transform duration-300 hover:-translate-y-1 sm:rounded-[30px] sm:p-2.5">
      <div className="relative aspect-square overflow-hidden rounded-[20px] bg-peach sm:rounded-[24px]">
        <Image
          src={product.image?.url ?? "/placeholders/snack.webp"}
          alt={product.image?.alt ?? product.name}
          fill
          sizes={PRODUCT_CARD_SIZES}
          className={`object-cover transition-transform duration-500 group-hover:scale-105 ${product.inStock ? "" : "grayscale-[60%]"}`}
        />
        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-2">
          <span className="inline-flex rounded-full bg-white/95 p-1 shadow-sm">
            <VegMark isVeg={product.isVeg} size={16} />
          </span>
          {bestSeller ? (
            <span className="inline-flex shrink-0 -rotate-[3deg] items-center gap-1 rounded-full bg-pink px-2.5 py-1 font-display text-xs tracking-wide text-ink uppercase shadow-sm outline-ink sm:text-sm">
              ★ Best seller
            </span>
          ) : (
            <span className="truncate rounded-full bg-white/95 px-2.5 py-1 font-display text-xs tracking-wide text-ink uppercase shadow-sm sm:text-sm">
              {product.categoryName}
            </span>
          )}
        </div>
        <div className="pointer-events-none absolute bottom-2 left-2" aria-live="polite">
          {product.inStock ? (
            <span className="inline-flex items-baseline gap-1 rounded-full bg-white/95 px-3 py-1 shadow-sm">
              {hasPrice ? (
                <>
                  <span className="font-display text-lg leading-none sm:text-xl">{formatPrice(variant.price)}</span>
                  {variant.label && <span className="text-xs font-semibold text-muted">/ {variant.label}</span>}
                </>
              ) : (
                <span className="text-xs font-bold sm:text-sm">Ask for price</span>
              )}
            </span>
          ) : (
            <span className="rounded-full bg-ink px-3 py-1 text-xs font-bold text-cream">Unavailable</span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col px-1.5 pt-3 pb-1 sm:px-2">
        <Heading className="text-[1.35rem] leading-[1.02] sm:text-2xl">
          <Link href={href} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none">
            {product.name}
          </Link>
        </Heading>
        {product.tagline && <p className="mt-1.5 line-clamp-2 text-[0.82rem] leading-snug text-muted sm:text-sm">{product.tagline}</p>}
        {product.inStock && product.variants.length > 1 ? (
          <div
            role="radiogroup"
            aria-label={`Pack size for ${product.name}`}
            className="relative z-10 mt-2.5 flex w-fit gap-1 rounded-full bg-cream p-1"
          >
            {product.variants.map((v, i) => (
              <button
                key={v.label}
                type="button"
                role="radio"
                aria-checked={i === picked}
                onClick={() => setPicked(i)}
                className={`min-h-8 rounded-full px-3 text-xs font-bold transition-colors sm:min-h-9 sm:px-3.5 sm:text-sm ${
                  i === picked ? "bg-ink text-cream" : "text-teal-ink hover:bg-mustard-soft"
                }`}
              >
                {v.label}
              </button>
            ))}
          </div>
        ) : (
          product.variants.length > 0 && (
            <p className="mt-2 text-xs font-semibold text-teal-ink">{product.variants.map((v) => v.label).join(" · ")}</p>
          )
        )}

        <div className="relative z-10 mt-auto flex items-center gap-2 pt-3">
          {product.inStock ? (
            <AddToCartButton
              compact
              item={{
                slug: product.slug,
                name: product.name,
                image: product.image?.url ?? null,
                variant: variant?.label ?? null,
                price: variant?.price ?? null,
                options: product.variants,
              }}
              className="min-h-11 flex-1 px-3 text-lg"
            />
          ) : (
            <span className="inline-flex min-h-11 flex-1 items-center justify-center rounded-full bg-peach px-3 text-sm font-bold whitespace-nowrap text-muted">
              Back soon
            </span>
          )}
          <Link
            href={href}
            aria-label={`View details: ${product.name}`}
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-ink text-cream press"
          >
            <ArrowRightIcon size={18} />
          </Link>
        </div>
      </div>
    </article>
  );
}
