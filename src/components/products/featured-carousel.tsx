import type { ProductCardData } from "@/lib/data/types";
import { CarouselControls } from "./carousel-controls";
import { ProductCard } from "./product-card";

/**
 * Featured products: a CSS scroll-snap carousel. The list is plain server HTML
 * (swipeable on touch, scrollable with keyboard); arrows are a small client island.
 * scroll-padding matches the side padding so the browser never auto-snaps on load
 * (Chrome treats that as a scroll and stops recording LCP).
 */
export function FeaturedCarousel({ products, whatsappNumber }: { products: ProductCardData[]; whatsappNumber: string }) {
  if (!products.length) return null;
  const trackId = "featured-track";
  return (
    <div className="relative">
      <CarouselControls trackId={trackId} />
      <ul
        id={trackId}
        className="no-scrollbar -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pt-1 pb-6 sm:gap-5"
        aria-label="Featured products"
        tabIndex={0}
      >
        {products.map((product) => (
          <li
            key={product.id}
            className="w-[72%] shrink-0 snap-start sm:w-[44%] md:w-[31%] lg:w-[23.5%]"
          >
            <ProductCard product={product} whatsappNumber={whatsappNumber} />
          </li>
        ))}
      </ul>
    </div>
  );
}
