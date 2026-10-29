"use client";

import Image from "next/image";
import { useState } from "react";
import type { ProductImage } from "@/lib/data/types";

/** Product image gallery. The first image is preloaded (it is the page's LCP element). */
export function ProductGallery({ images, productName }: { images: ProductImage[]; productName: string }) {
  const list = images.length
    ? images
    : [{ id: "placeholder", url: "/placeholders/snack.webp", alt: productName, width: 1200, height: 1200 }];
  const [active, setActive] = useState(0);
  const current = list[active] ?? list[0];

  return (
    <div>
      <div className="relative aspect-square overflow-hidden rounded-[32px] bg-peach shadow-[var(--shadow-sticker-lg)] ring-4 ring-white">
        <Image
          key={current.id}
          src={current.url}
          alt={current.alt || productName}
          fill
          preload={active === 0}
          fetchPriority={active === 0 ? "high" : "auto"}
          sizes="(min-width: 1024px) 560px, (min-width: 640px) 80vw, 100vw"
          className="object-cover"
        />
      </div>
      {list.length > 1 && (
        <ul className="mt-4 flex gap-3 overflow-x-auto pb-1" aria-label={`${productName} photos`}>
          {list.map((img, i) => (
            <li key={img.id}>
              <button
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Show photo ${i + 1} of ${list.length}`}
                aria-pressed={i === active}
                className={`relative block size-20 overflow-hidden rounded-2xl ring-1 ring-ink/10 transition ${
                  i === active ? "ring-4 ring-mustard" : "opacity-80 hover:opacity-100"
                }`}
              >
                <Image src={img.url} alt="" fill sizes="80px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
