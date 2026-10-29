"use client";

import { useId, useState } from "react";
import { AddToCartButton } from "@/components/cart/add-to-cart-button";
import { MinusIcon, PlusIcon, WhatsAppIcon } from "@/components/icons";
import type { Variant } from "@/lib/data/types";
import { formatPrice } from "@/lib/format";
import { defaultVariantIndex } from "@/lib/variants";
import { productOrderMessage, whatsappLink } from "@/lib/whatsapp";

interface Props {
  productName: string;
  slug: string;
  image: string | null;
  variants: Variant[];
  inStock: boolean;
  whatsappNumber: string;
  /** Made-to-order notice, e.g. "Please order at least 2 days in advance…" */
  notice?: string | null;
}

const MAX_QTY = 200;

/** Pack + quantity picker that adds to the cart (or orders just this item on WhatsApp). */
export function OrderPanel({ productName, slug, image, variants, inStock, whatsappNumber, notice }: Props) {
  const [variantId, setVariantId] = useState(variants[defaultVariantIndex(variants.map((v) => v.weightLabel))]?.id ?? null);
  const [qty, setQty] = useState(1);
  const groupId = useId();
  const qtyId = useId();
  const variant = variants.find((v) => v.id === variantId) ?? variants[0] ?? null;
  const href = whatsappLink(whatsappNumber, productOrderMessage(productName, variant?.weightLabel ?? null, qty));
  const total = typeof variant?.price === "number" ? variant.price * qty : null;

  return (
    <div className="rounded-[28px] bg-white p-5 sticker sm:p-6">
      {variants.length > 0 && (
        <fieldset>
          <legend id={groupId} className="text-sm font-bold">
            Choose pack size
          </legend>
          <div className="mt-2 flex flex-wrap gap-2" role="radiogroup" aria-labelledby={groupId}>
            {variants.map((v) => {
              const checked = v.id === variant?.id;
              return (
                <label
                  key={v.id}
                  className={`relative flex min-h-12 cursor-pointer flex-col justify-center rounded-2xl border-2 px-4 py-2 transition-colors has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-mustard ${
                    checked ? "border-ink bg-ink text-cream" : "border-ink/15 bg-cream hover:bg-mustard-soft"
                  }`}
                >
                  <input
                    type="radio"
                    name={`variant-${groupId}`}
                    value={v.id}
                    checked={checked}
                    onChange={() => setVariantId(v.id)}
                    className="sr-only"
                  />
                  <span className="font-bold">{v.weightLabel}</span>
                  <span className={`text-sm ${checked ? "text-cream/80" : "text-muted"}`}>{formatPrice(v.price)}</span>
                </label>
              );
            })}
          </div>
        </fieldset>
      )}

      <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <label htmlFor={qtyId} className="text-sm font-bold">
            Quantity
          </label>
          <div className="mt-2 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              aria-label="Decrease quantity"
              className="inline-flex size-12 items-center justify-center rounded-full bg-cream sticker-sm disabled:opacity-40"
              disabled={qty <= 1}
            >
              <MinusIcon />
            </button>
            <input
              id={qtyId}
              type="number"
              inputMode="numeric"
              min={1}
              max={MAX_QTY}
              value={qty}
              onChange={(e) => {
                const n = Math.round(Number(e.target.value));
                setQty(Number.isFinite(n) ? Math.min(MAX_QTY, Math.max(1, n)) : 1);
              }}
              className="h-12 w-16 rounded-xl border-2 border-ink/15 bg-cream text-center text-lg font-bold"
            />
            <button
              type="button"
              onClick={() => setQty((q) => Math.min(MAX_QTY, q + 1))}
              aria-label="Increase quantity"
              className="inline-flex size-12 items-center justify-center rounded-full bg-mustard sticker-sm disabled:opacity-40"
              disabled={qty >= MAX_QTY}
            >
              <PlusIcon />
            </button>
          </div>
        </div>
        <p className="text-right" aria-live="polite">
          <span className="block text-sm text-muted">Estimated total</span>
          <span className="font-display text-3xl font-extrabold">{total === null ? "On WhatsApp" : formatPrice(total)}</span>
        </p>
      </div>

      {notice && inStock && (
        <p className="mt-5 flex items-start gap-2 rounded-2xl bg-mustard-soft px-4 py-3 text-sm font-semibold">
          <span aria-hidden>⏰</span>
          <span>{notice}</span>
        </p>
      )}

      {inStock ? (
        <>
          <AddToCartButton
            qty={qty}
            item={{
              slug,
              name: productName,
              image,
              variant: variant?.weightLabel ?? null,
              price: variant?.price ?? null,
              options: variants.map((v) => ({ label: v.weightLabel, price: v.price })),
            }}
            className="mt-6 min-h-14 w-full px-6 text-2xl"
          />
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 text-sm font-bold underline-offset-4 hover:underline"
          >
            <WhatsAppIcon size={18} /> Or order just this on WhatsApp
          </a>
        </>
      ) : (
        <div className="mt-6 rounded-2xl bg-peach p-4 text-center">
          <p className="font-bold">Not taking orders for this right now</p>
          <a
            href={whatsappLink(whatsappNumber, `Hi Crunchy Snackzzz! Please let me know when I can order ${productName} again.`)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-flex min-h-11 items-center gap-2 font-bold text-pink-ink underline underline-offset-4"
          >
            <WhatsAppIcon size={18} /> Ask when it&apos;s available
          </a>
        </div>
      )}
      <p className="mt-2 text-center text-xs text-muted">
        Add everything you like, then send your whole list from the cart on WhatsApp. Final price and delivery are confirmed in chat.
      </p>
    </div>
  );
}
