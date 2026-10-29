import type { ProductCardData } from "@/lib/data/types";
import { ProductCard } from "./product-card";

/** Server-rendered product grid (category pages, "You may also like"). */
export function ProductGrid({ products, whatsappNumber }: { products: ProductCardData[]; whatsappNumber: string }) {
  if (!products.length) {
    return (
      <div className="rounded-3xl border-2 border-dashed border-ink/40 bg-white/60 p-10 text-center">
        <p className="font-display text-2xl font-bold">New snacks are on the way!</p>
        <p className="mt-2 text-muted">Message us on WhatsApp to ask what&apos;s available today.</p>
      </div>
    );
  }
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
      {products.map((product) => (
        <li key={product.id}>
          <ProductCard product={product} whatsappNumber={whatsappNumber} />
        </li>
      ))}
    </ul>
  );
}
