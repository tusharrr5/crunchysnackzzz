"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AddToCartButton } from "@/components/cart/add-to-cart-button";
import { defaultVariantIndex } from "@/lib/variants";

export interface BestSeller {
  slug: string;
  name: string;
  tagline: string | null;
  image: { url: string; alt: string };
  variants: { label: string; price: number | null }[];
}

const DURATION_MS = 3000;
const MAIN_SIZES =
  "(min-width: 1280px) 520px, (min-width: 1024px) 40vw, (min-width: 640px) 500px, 86vw";

/**
 * Hero animation: the best sellers take turns in the big photo frame. Each
 * thumbnail's progress bar moves the showcase on when it fills (a CSS animation,
 * so it pauses on hover/focus for free). The first photo is server-rendered and
 * preloaded as the page's LCP image. With reduced motion nothing auto-rotates;
 * the thumbnails still switch the photo.
 */
export function BestSellersShowcase({ items }: { items: BestSeller[] }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  if (!items.length) return null;
  const current = items[active] ?? items[0];
  const pack = current.variants[defaultVariantIndex(current.variants.map((v) => v.label))] ?? null;
  const next = () => setActive((i) => (i + 1) % items.length);

  return (
    <div
      role="group"
      aria-roledescription="carousel"
      aria-label="Our best sellers"
      className={`relative ${paused ? "bs-paused" : ""}`}
      onPointerEnter={(e) => e.pointerType === "mouse" && setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={(e) => e.target.matches(":focus-visible") && setPaused(true)}
      onBlur={(e) =>
        !e.currentTarget.contains(e.relatedTarget) && setPaused(false)
      }
      style={{ "--bs-duration": `${DURATION_MS}ms` } as React.CSSProperties}
    >
      <div
        className="absolute inset-x-0 top-[12%] bottom-0 rounded-[32px] bg-mustard"
        aria-hidden
      />

      <div className="relative mx-[6%] aspect-[6/5] overflow-hidden rounded-[28px] bg-peach shadow-[var(--shadow-sticker-lg)] ring-4 ring-white">
        {items.map((item, i) => (
          <div
            key={item.slug}
            aria-hidden={i !== active}
            className={`absolute inset-0 transition-opacity duration-700 ease-out ${i === active ? "z-[1] opacity-100" : "opacity-0"}`}
          >
            <Image
              src={item.image.url}
              alt={item.image.alt}
              fill
              preload={i === 0}
              fetchPriority={i === 0 ? "high" : "low"}
              sizes={MAIN_SIZES}
              className={`object-cover ${i === active ? "bs-zoom" : ""}`}
            />
          </div>
        ))}

        <span className="absolute top-3 left-3 z-[2] inline-flex -rotate-[4deg] items-center gap-1.5 rounded-full bg-pink px-3.5 py-1 font-display text-sm tracking-wide text-ink uppercase shadow-[var(--shadow-sticker-sm)] outline-ink sm:text-lg">
          ★ Best seller
        </span>

        <div
          key={current.slug}
          className="absolute inset-x-3 bottom-3 z-[2] flex items-center justify-between gap-2 rounded-[20px] bg-white/95 py-2 pr-2 pl-4 text-left shadow-[var(--shadow-sticker)] motion-safe:animate-pop-in sm:inset-x-4 sm:bottom-4"
        >
          <div className="min-w-0">
            <Link
              href={`/products/${current.slug}`}
              className="block truncate font-display text-xl leading-tight hover:underline sm:text-2xl"
            >
              {current.name}
            </Link>
            {current.tagline && (
              <p className="truncate text-xs text-muted sm:text-sm">
                {current.tagline}
              </p>
            )}
          </div>
          <AddToCartButton
            compact
            item={{
              slug: current.slug,
              name: current.name,
              image: current.image.url,
              variant: pack?.label ?? null,
              price: pack?.price ?? null,
              options: current.variants,
            }}
            className="min-h-11 shrink-0 px-4 text-base sm:text-lg"
          />
        </div>
      </div>

      <div className="relative flex justify-center gap-3 px-4 pt-4 pb-5 sm:gap-5">
        {items.map((item, i) => (
          <button
            key={item.slug}
            type="button"
            onClick={() => setActive(i)}
            aria-label={`Show ${item.name}`}
            aria-current={i === active}
            className="group flex flex-col items-center gap-1.5 rounded-full focus-visible:outline-none"
          >
            <span
              className={`relative block size-14 overflow-hidden rounded-full ring-4 transition-transform duration-300 sm:size-[4.5rem] ${
                i === active
                  ? "scale-110 ring-ink"
                  : "ring-white group-hover:scale-105"
              } group-focus-visible:outline-3 group-focus-visible:outline-offset-2 group-focus-visible:outline-mustard`}
            >
              <Image
                src={item.image.url}
                alt=""
                fill
                sizes="72px"
                className="object-cover"
              />
            </span>
            <span
              className="block h-1 w-10 overflow-hidden rounded-full bg-ink/15 sm:w-12"
              aria-hidden
            >
              {i === active && !reduced && items.length > 1 && (
                <span
                  key={active}
                  className="bs-progress block h-full rounded-full bg-ink"
                  onAnimationEnd={next}
                />
              )}
              {i === active && (reduced || items.length < 2) && (
                <span className="block h-full rounded-full bg-ink" />
              )}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
