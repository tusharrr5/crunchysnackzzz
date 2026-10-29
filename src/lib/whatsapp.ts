import { BRAND_NAME } from "./seo-defaults";

/** Build a wa.me click-to-chat link with a URL-encoded, pre-filled message. */
export function whatsappLink(number: string, message?: string): string {
  const digits = number.replace(/\D/g, "");
  const base = `https://wa.me/${digits}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export function productOrderMessage(productName: string, variant: string | null, quantity = 1): string {
  const item = variant ? `${productName} (${variant})` : productName;
  return `Hi ${BRAND_NAME}! I want to order: ${item} x ${quantity}. Please share price and delivery details.`;
}

export interface CartMessageLine {
  name: string;
  variant: string | null;
  qty: number;
  price: number | null;
}

export interface CartMessageDetails {
  neededBy?: string;
  name?: string;
}

const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;

/** The whole cart as one WhatsApp message. */
export function cartOrderMessage(lines: CartMessageLine[], details: CartMessageDetails): string {
  const rows = lines.map((l, i) => {
    const item = l.variant ? `${l.name} (${l.variant})` : l.name;
    const price = typeof l.price === "number" ? ` — ${inr(l.price * l.qty)}` : "";
    return `${i + 1}. ${item} x ${l.qty}${price}`;
  });
  const known = lines.filter((l) => typeof l.price === "number");
  const total = known.reduce((sum, l) => sum + (l.price as number) * l.qty, 0);
  const parts = [`Hi ${BRAND_NAME}! I'd like to order:`, "", ...rows, ""];
  if (known.length) parts.push(`Estimated total: ${inr(total)}${known.length < lines.length ? " + items to confirm" : ""}`);
  if (details.neededBy) parts.push(`Needed by: ${details.neededBy}`);
  if (details.name?.trim()) parts.push(`Name: ${details.name.trim()}`);
  parts.push("", "Please confirm the price and availability. Thank you!");
  return parts.join("\n");
}

export const GENERAL_ORDER_MESSAGE = `Hi ${BRAND_NAME}! I'd like to place an order. Please share the menu, prices and delivery details.`;

export const BULK_ORDER_MESSAGE = `Hi ${BRAND_NAME}! I'd like to enquire about a bulk / festive order. Please share the details.`;
