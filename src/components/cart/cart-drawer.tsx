"use client";

import { AnimatePresence, LazyMotion, m } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import {
  BagIcon,
  CloseIcon,
  MinusIcon,
  PlusIcon,
  WhatsAppIcon,
} from "@/components/icons";
import { cart, cartCount, useCart } from "@/lib/cart/store";
import { formatPrice, leadDaysLabel } from "@/lib/format";
import { lockScroll } from "@/lib/scroll-lock";
import {
  cartOrderMessage,
  MESSAGE_LANGUAGES,
  type MessageLanguage,
  whatsappLink,
} from "@/lib/whatsapp";

const LANGUAGE_KEY = "crunchy-snackzzz-message-language";
const MAX_MESSAGE = 2000;

const loadMotionFeatures = () =>
  import("@/lib/motion-features").then((mod) => mod.default);

function isoDate(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function prettyDate(iso: string) {
  const [y, mo, d] = iso.split("-").map(Number);
  return new Date(y, mo - 1, d).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/**
 * Slide-over cart. Visitors adjust pack sizes and quantities, say when they need
 * the order and give their name, pick English or Hinglish, check (and edit, if
 * they like) the message, then send the whole list as one WhatsApp message.
 * Also shows the "Added to cart" toast.
 */
export function CartDrawer({
  whatsappNumber,
  orderLeadDays,
}: {
  whatsappNumber: string;
  orderLeadDays: number;
}) {
  const lines = useCart();
  const [open, setOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [neededBy, setNeededBy] = useState("");
  const [name, setName] = useState("");
  const [language, setLanguage] = useState<MessageLanguage>("en");
  // null = follow the cart; a string = the visitor's own edited message.
  const [customMessage, setCustomMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [minDate, setMinDate] = useState("");
  const closeRef = useRef<HTMLButtonElement>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  const pathname = usePathname();
  const [lastPath, setLastPath] = useState(pathname);
  const id = useId();

  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    const onOpen = () => {
      const d = new Date();
      d.setDate(d.getDate() + Math.max(0, orderLeadDays));
      setMinDate(isoDate(d));
      try {
        const saved = window.localStorage.getItem(LANGUAGE_KEY);
        if (saved === "en" || saved === "hinglish") setLanguage(saved);
      } catch {
        // Storage blocked (private mode): stay on the current language.
      }
      setOpen(true);
    };
    window.addEventListener("cart:open", onOpen);
    const offAdded = cart.onAdded((n) => {
      setToast(n);
      clearTimeout(toastTimer.current);
      toastTimer.current = setTimeout(() => setToast(null), 2600);
    });
    return () => {
      window.removeEventListener("cart:open", onOpen);
      offAdded();
      clearTimeout(toastTimer.current);
    };
  }, [orderLeadDays]);

  const chooseLanguage = (value: MessageLanguage) => {
    setLanguage(value);
    setCustomMessage(null);
    try {
      window.localStorage.setItem(LANGUAGE_KEY, value);
    } catch {
      // Not remembered next time; that's fine.
    }
  };

  useEffect(() => {
    lockScroll(open);
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      lockScroll(false);
    };
  }, [open]);

  const count = cartCount(lines);
  const priced = lines.filter((l) => typeof l.price === "number");
  const total = priced.reduce((sum, l) => sum + (l.price as number) * l.qty, 0);
  const generatedMessage = cartOrderMessage(
    lines.map((l) => ({
      name: l.name,
      variant: l.variant,
      qty: l.qty,
      price: l.price,
    })),
    { neededBy: neededBy ? prettyDate(neededBy) : undefined, name },
    language,
  );
  const message = customMessage ?? generatedMessage;

  const send = () => {
    if (!lines.length) return;
    if (!neededBy) {
      setError("Please choose the date you need your order.");
      return;
    }
    if (minDate && neededBy < minDate) {
      setError(
        `Please choose a date at least ${leadDaysLabel(orderLeadDays)} from today — everything is made fresh to order.`,
      );
      return;
    }
    if (!message.trim()) {
      setError("Your message is empty. Tap “Reset message” to fill it in again.");
      return;
    }
    setError(null);
    window.open(
      whatsappLink(whatsappNumber, message.trim()),
      "_blank",
      "noopener,noreferrer",
    );
  };

  const inputClass =
    "w-full rounded-2xl border-2 border-ink/10 bg-cream px-4 py-2.5 text-base text-ink placeholder:text-muted/60 focus:border-ink focus:outline-none";

  return (
    <LazyMotion features={loadMotionFeatures} strict>
      <AnimatePresence>
        {toast && !open && (
          <m.div
            key="toast"
            role="status"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="pointer-events-none fixed inset-x-3 bottom-[5.5rem] z-[65] mx-auto w-fit max-w-[calc(100%-1.5rem)] truncate rounded-full bg-teal px-5 py-2.5 text-sm font-bold text-ink shadow-[var(--shadow-sticker-lg)] sm:right-6 sm:left-auto sm:mx-0"
          >
            ✓ {toast} added to cart
          </m.div>
        )}

        {open && (
          <>
            <m.div
              key="backdrop"
              className="fixed inset-0 z-[70] bg-ink/45"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              aria-hidden
            />
            <m.aside
              key="drawer"
              role="dialog"
              aria-modal="true"
              aria-labelledby={`${id}-title`}
              className="fixed inset-y-0 right-0 z-[71] flex w-full max-w-md flex-col bg-cream shadow-[var(--shadow-sticker-lg)] sm:rounded-l-[32px]"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{
                type: "tween",
                duration: 0.28,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              <div className="flex items-center justify-between gap-3 px-5 pt-5 pb-3">
                <h2 id={`${id}-title`} className="text-4xl uppercase">
                  Your cart{" "}
                  {count > 0 && (
                    <span className="text-pink-ink">({count})</span>
                  )}
                </h2>
                <button
                  ref={closeRef}
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close cart"
                  className="inline-flex size-11 items-center justify-center rounded-full bg-white shadow-[var(--shadow-sticker-sm)]"
                >
                  <CloseIcon />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto overscroll-contain px-5 pb-6">
                {lines.length === 0 ? (
                  <div className="mt-10 text-center">
                    <span className="mx-auto inline-flex size-20 items-center justify-center rounded-full bg-mustard-soft">
                      <BagIcon size={34} />
                    </span>
                    <p className="mt-4 font-display text-2xl uppercase">
                      Your cart is empty
                    </p>
                    <p className="mt-1 text-muted">
                      Add a few snacks and send your whole order in one WhatsApp
                      message.
                    </p>
                    <Link
                      href="/products"
                      onClick={() => setOpen(false)}
                      className="mt-6 inline-flex min-h-12 items-center rounded-full bg-mustard px-6 font-display text-lg tracking-wide uppercase outline-ink"
                    >
                      Browse snacks
                    </Link>
                  </div>
                ) : (
                  <>
                    <ul className="grid gap-3">
                      {lines.map((l) => (
                        <li
                          key={`${l.slug}:${l.variant}`}
                          className="flex gap-3 rounded-[22px] bg-white p-2.5 shadow-[var(--shadow-sticker-sm)]"
                        >
                          <div className="relative size-20 shrink-0 overflow-hidden rounded-2xl bg-peach">
                            {l.image && (
                              <Image
                                src={l.image}
                                alt=""
                                fill
                                sizes="80px"
                                className="object-cover"
                              />
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-start justify-between gap-2">
                              <Link
                                href={`/products/${l.slug}`}
                                onClick={() => setOpen(false)}
                                className="font-display text-xl leading-tight hover:underline"
                              >
                                {l.name}
                              </Link>
                              <button
                                type="button"
                                onClick={() => cart.remove(l.slug, l.variant)}
                                aria-label={`Remove ${l.name} from cart`}
                                className="-mt-1 -mr-1 inline-flex size-9 shrink-0 items-center justify-center rounded-full text-muted hover:bg-peach"
                              >
                                <CloseIcon size={16} />
                              </button>
                            </div>
                            <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
                              {l.options.length > 1 ? (
                                <select
                                  aria-label={`Pack size for ${l.name}`}
                                  value={l.variant ?? ""}
                                  onChange={(e) =>
                                    cart.setVariant(
                                      l.slug,
                                      l.variant,
                                      e.target.value,
                                    )
                                  }
                                  className="min-h-10 rounded-full border-2 border-ink/10 bg-cream px-3 text-sm font-semibold"
                                >
                                  {l.options.map((o) => (
                                    <option key={o.label} value={o.label}>
                                      {o.label}
                                      {typeof o.price === "number"
                                        ? ` · ${formatPrice(o.price)}`
                                        : ""}
                                    </option>
                                  ))}
                                </select>
                              ) : (
                                <span className="text-sm font-semibold text-muted">
                                  {l.variant}
                                </span>
                              )}
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() =>
                                    cart.setQty(l.slug, l.variant, l.qty - 1)
                                  }
                                  disabled={l.qty <= 1}
                                  aria-label={`One less ${l.name}`}
                                  className="inline-flex size-10 items-center justify-center rounded-full bg-cream disabled:opacity-40"
                                >
                                  <MinusIcon size={16} />
                                </button>
                                <span
                                  className="w-7 text-center font-bold tabular-nums"
                                  aria-live="polite"
                                >
                                  {l.qty}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    cart.setQty(l.slug, l.variant, l.qty + 1)
                                  }
                                  aria-label={`One more ${l.name}`}
                                  className="inline-flex size-10 items-center justify-center rounded-full bg-mustard"
                                >
                                  <PlusIcon size={16} />
                                </button>
                              </div>
                            </div>
                            <p className="mt-1 text-sm font-bold">
                              {typeof l.price === "number"
                                ? formatPrice(l.price * l.qty)
                                : "Price on WhatsApp"}
                            </p>
                          </div>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-5 grid gap-4 rounded-[24px] bg-white p-4 shadow-[var(--shadow-sticker-sm)]">
                      <div>
                        <label
                          htmlFor={`${id}-date`}
                          className="mb-1.5 block text-sm font-bold"
                        >
                          When do you need it? *
                        </label>
                        <input
                          id={`${id}-date`}
                          type="date"
                          min={minDate}
                          value={neededBy}
                          onChange={(e) => setNeededBy(e.target.value)}
                          className={`${inputClass} min-h-12`}
                        />
                        {orderLeadDays > 0 && (
                          <p className="mt-1 text-xs text-muted">
                            Everything is made fresh to order — please allow at
                            least {leadDaysLabel(orderLeadDays)}.
                          </p>
                        )}
                      </div>
                      <div>
                        <label
                          htmlFor={`${id}-name`}
                          className="mb-1.5 block text-sm font-bold"
                        >
                          Your name
                        </label>
                        <input
                          id={`${id}-name`}
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          maxLength={60}
                          autoComplete="name"
                          className={`${inputClass} min-h-12`}
                        />
                      </div>
                      <fieldset>
                        <legend className="mb-1.5 text-sm font-bold">
                          Message language
                        </legend>
                        <div className="grid grid-cols-2 gap-2">
                          {MESSAGE_LANGUAGES.map((opt) => (
                            <label
                              key={opt.value}
                              className={`flex min-h-11 cursor-pointer items-center justify-center rounded-full border-2 font-display text-lg tracking-wide uppercase transition-colors has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-mustard ${
                                language === opt.value
                                  ? "border-ink bg-ink text-cream"
                                  : "border-ink/10 bg-cream"
                              }`}
                            >
                              <input
                                type="radio"
                                name={`${id}-language`}
                                value={opt.value}
                                checked={language === opt.value}
                                onChange={() => chooseLanguage(opt.value)}
                                className="sr-only"
                              />
                              {opt.label}
                            </label>
                          ))}
                        </div>
                      </fieldset>
                      <div>
                        <div className="mb-1.5 flex items-baseline justify-between gap-3">
                          <label
                            htmlFor={`${id}-message`}
                            className="block text-sm font-bold"
                          >
                            Your WhatsApp message
                          </label>
                          {customMessage !== null && (
                            <button
                              type="button"
                              onClick={() => setCustomMessage(null)}
                              className="text-sm font-semibold text-pink-ink underline underline-offset-4"
                            >
                              Reset message
                            </button>
                          )}
                        </div>
                        <textarea
                          id={`${id}-message`}
                          value={message}
                          onChange={(e) => setCustomMessage(e.target.value)}
                          rows={9}
                          maxLength={MAX_MESSAGE}
                          className={`${inputClass} text-sm leading-relaxed`}
                        />
                        <p className="mt-1 text-xs text-muted">
                          {customMessage === null
                            ? "This is exactly what we'll receive. You can edit it before sending."
                            : "You've edited the message, so cart changes won't update it. Tap “Reset message” to start again."}
                        </p>
                      </div>
                    </div>
                  </>
                )}
              </div>

              {lines.length > 0 && (
                <div className="border-t border-ink/10 bg-white px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
                  <div className="flex items-baseline justify-between">
                    <span className="text-sm font-semibold text-muted">
                      Estimated total
                    </span>
                    <span className="font-display text-3xl">
                      {priced.length ? formatPrice(total) : "On WhatsApp"}
                    </span>
                  </div>
                  {priced.length > 0 && priced.length < lines.length && (
                    <p className="text-right text-xs text-muted">
                      + prices for some items confirmed on WhatsApp
                    </p>
                  )}
                  {error && (
                    <p
                      role="alert"
                      className="mt-2 rounded-xl bg-pink-soft px-3 py-2 text-sm font-semibold"
                    >
                      {error}
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={send}
                    className="mt-3 inline-flex min-h-14 w-full items-center justify-center gap-2 rounded-full bg-whatsapp px-6 font-display text-xl tracking-wide text-ink uppercase outline-ink press"
                  >
                    <WhatsAppIcon size={24} /> Send order on WhatsApp
                  </button>
                  <div className="mt-2 flex justify-between text-sm">
                    <button
                      type="button"
                      onClick={() => setOpen(false)}
                      className="min-h-11 font-semibold underline-offset-4 hover:underline"
                    >
                      Keep shopping
                    </button>
                    <button
                      type="button"
                      onClick={() => cart.clear()}
                      className="min-h-11 font-semibold text-danger underline-offset-4 hover:underline"
                    >
                      Clear cart
                    </button>
                  </div>
                </div>
              )}
            </m.aside>
          </>
        )}
      </AnimatePresence>
    </LazyMotion>
  );
}
