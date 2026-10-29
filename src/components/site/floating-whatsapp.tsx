"use client";

import { usePathname } from "next/navigation";
import { ArrowRightIcon, BagIcon, WhatsAppIcon } from "@/components/icons";
import { cartCount, openCart, useCart } from "@/lib/cart/store";
import { formatPrice } from "@/lib/format";
import { GENERAL_ORDER_MESSAGE, whatsappLink } from "@/lib/whatsapp";

/**
 * Bottom action: a "View cart" bar once something is in the cart, otherwise the
 * floating WhatsApp button (hidden on product pages, which have their own button).
 */
export function FloatingWhatsApp({ number }: { number: string }) {
  const pathname = usePathname();
  const lines = useCart();
  const count = cartCount(lines);

  if (count > 0) {
    const priced = lines.filter((l) => typeof l.price === "number");
    const total = priced.reduce((sum, l) => sum + (l.price as number) * l.qty, 0);
    return (
      <button
        type="button"
        onClick={openCart}
        className="fixed inset-x-3 z-50 mx-auto flex min-h-14 max-w-md items-center justify-between gap-3 rounded-full bg-ink pr-2 pl-5 text-cream shadow-[var(--shadow-sticker-lg)] press sm:inset-x-auto sm:right-6 sm:w-auto sm:min-w-80"
        style={{ bottom: "max(0.9rem, env(safe-area-inset-bottom))" }}
      >
        <span className="flex items-center gap-2.5 font-semibold">
          <BagIcon size={20} />
          {count} {count === 1 ? "item" : "items"}
          {priced.length > 0 && <span className="text-cream/70">· {formatPrice(total)}</span>}
        </span>
        <span className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-mustard px-4 font-display text-lg tracking-wide text-ink uppercase">
          View cart <ArrowRightIcon size={16} />
        </span>
      </button>
    );
  }

  if (/^\/products\/[^/]+$/.test(pathname)) return null;
  return (
    <a
      href={whatsappLink(number, GENERAL_ORDER_MESSAGE)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Order on WhatsApp"
      className="group fixed right-4 z-50 inline-flex items-center gap-2 rounded-full bg-whatsapp p-3.5 text-ink shadow-[var(--shadow-sticker-lg)] press sm:right-6"
      style={{ bottom: "max(1rem, env(safe-area-inset-bottom))" }}
    >
      <WhatsAppIcon size={28} />
      <span className="hidden pr-1 font-bold md:inline">Order on WhatsApp</span>
    </a>
  );
}
