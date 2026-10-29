"use client";

import { useSyncExternalStore } from "react";

/*
 * Shopping cart kept in the visitor's own browser (localStorage). There is no
 * checkout: the cart is sent to the shop as one WhatsApp message. Storage can be
 * unavailable (private mode, blocked cookies) — the cart then simply lasts for
 * the current page session.
 */

export interface CartOption {
  label: string;
  price: number | null;
}

export interface CartLine {
  slug: string;
  name: string;
  image: string | null;
  variant: string | null;
  price: number | null;
  qty: number;
  options: CartOption[];
}

export type CartItemInput = Omit<CartLine, "qty">;

const KEY = "crunchy-snackzzz-cart-v1";
const MAX_QTY = 200;
const EMPTY: CartLine[] = [];

let lines: CartLine[] = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();
const addedListeners = new Set<(name: string) => void>();

function isLine(value: unknown): value is CartLine {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  return typeof v.slug === "string" && typeof v.name === "string" && typeof v.qty === "number" && Array.isArray(v.options);
}

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(KEY) ?? "[]");
    if (Array.isArray(parsed)) lines = parsed.filter(isLine).slice(0, 100);
  } catch {
    lines = EMPTY;
  }
  window.addEventListener("storage", (e) => {
    if (e.key !== KEY) return;
    loaded = false;
    load();
    listeners.forEach((l) => l());
  });
}

function commit(next: CartLine[]) {
  lines = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Storage unavailable: keep the cart in memory only.
  }
  listeners.forEach((l) => l());
}

const same = (l: CartLine, slug: string, variant: string | null) => l.slug === slug && l.variant === variant;
const clampQty = (n: number) => Math.min(MAX_QTY, Math.max(1, Math.round(n) || 1));

export const cart = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  getSnapshot(): CartLine[] {
    load();
    return lines;
  },
  getServerSnapshot(): CartLine[] {
    return EMPTY;
  },
  add(item: CartItemInput, qty = 1) {
    load();
    const existing = lines.find((l) => same(l, item.slug, item.variant));
    commit(
      existing
        ? lines.map((l) => (l === existing ? { ...l, qty: clampQty(l.qty + qty) } : l))
        : [...lines, { ...item, qty: clampQty(qty) }],
    );
    addedListeners.forEach((l) => l(item.name));
  },
  setQty(slug: string, variant: string | null, qty: number) {
    commit(lines.map((l) => (same(l, slug, variant) ? { ...l, qty: clampQty(qty) } : l)));
  },
  setVariant(slug: string, variant: string | null, next: string) {
    const line = lines.find((l) => same(l, slug, variant));
    if (!line || line.variant === next) return;
    const option = line.options.find((o) => o.label === next);
    const target = lines.find((l) => same(l, slug, next));
    if (target) {
      // Already in the cart with that pack size: merge the quantities.
      commit(lines.filter((l) => l !== line).map((l) => (l === target ? { ...l, qty: clampQty(l.qty + line.qty) } : l)));
    } else {
      commit(lines.map((l) => (l === line ? { ...l, variant: next, price: option?.price ?? null } : l)));
    }
  },
  remove(slug: string, variant: string | null) {
    commit(lines.filter((l) => !same(l, slug, variant)));
  },
  clear() {
    commit(EMPTY);
  },
  onAdded(listener: (name: string) => void) {
    addedListeners.add(listener);
    return () => addedListeners.delete(listener);
  },
};

export function useCart(): CartLine[] {
  return useSyncExternalStore(cart.subscribe, cart.getSnapshot, cart.getServerSnapshot);
}

export function cartCount(items: CartLine[]): number {
  return items.reduce((sum, l) => sum + l.qty, 0);
}

/** Open the cart drawer from anywhere (header button, floating bar, "View cart" links). */
export function openCart() {
  window.dispatchEvent(new Event("cart:open"));
}
