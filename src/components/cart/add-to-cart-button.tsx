"use client";

import { useEffect, useRef, useState } from "react";
import { BagIcon, CheckIcon } from "@/components/icons";
import { cart, type CartItemInput } from "@/lib/cart/store";

interface Props {
  item: CartItemInput;
  qty?: number;
  className?: string;
  /** Short label on small cards ("Add"), full label elsewhere ("Add to cart"). */
  compact?: boolean;
}

export function AddToCartButton({ item, qty = 1, className = "", compact = false }: Props) {
  const [added, setAdded] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <button
      type="button"
      onClick={() => {
        cart.add(item, qty);
        setAdded(true);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setAdded(false), 1600);
      }}
      aria-label={`Add ${item.name}${item.variant ? ` (${item.variant})` : ""} to cart`}
      className={`inline-flex items-center justify-center gap-1.5 rounded-full font-display tracking-wide uppercase outline-ink press transition-colors ${
        added ? "bg-teal" : "bg-mustard"
      } ${className}`}
    >
      {added ? <CheckIcon size={18} /> : <BagIcon size={18} />}
      {added ? "Added" : compact ? (
        <>
          Add<span className="hidden sm:inline">to cart</span>
        </>
      ) : (
        "Add to cart"
      )}
    </button>
  );
}
