"use client";

import { BagIcon } from "@/components/icons";
import { cartCount, openCart, useCart } from "@/lib/cart/store";

/** Header cart button with item count. */
export function CartButton() {
  const count = cartCount(useCart());
  return (
    <button
      type="button"
      onClick={openCart}
      aria-label={count ? `Open cart, ${count} ${count === 1 ? "item" : "items"}` : "Open cart"}
      className="relative inline-flex min-h-12 items-center gap-2 rounded-full bg-mustard px-3.5 font-display text-lg tracking-wide uppercase outline-ink press sm:px-5"
    >
      <BagIcon size={20} />
      <span className="hidden sm:inline">Cart</span>
      {count > 0 && (
        <span className="absolute -top-1.5 -right-1.5 inline-flex min-w-6 items-center justify-center rounded-full bg-pink px-1.5 font-sans text-xs font-bold text-ink ring-2 ring-white sm:static sm:ring-0">
          {count}
        </span>
      )}
    </button>
  );
}
