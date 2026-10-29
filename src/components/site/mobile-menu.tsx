"use client";

import { AnimatePresence, LazyMotion, m } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import {
  CloseIcon,
  MenuIcon,
  PhoneIcon,
  WhatsAppIcon,
} from "@/components/icons";
import { lockScroll } from "@/lib/scroll-lock";
import type { NavItem } from "./nav";

const loadMotionFeatures = () =>
  import("@/lib/motion-features").then((mod) => mod.default);

interface Props {
  items: NavItem[];
  whatsappHref: string;
  phone: string;
  phoneHref: string;
}

export function MobileMenu({ items, whatsappHref, phone, phoneHref }: Props) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);
  const pathname = usePathname();
  const [lastPath, setLastPath] = useState(pathname);

  // Close the menu after navigating (adjusting state during render, per React docs).
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    lockScroll(open);
    if (!open) return;
    firstLinkRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      lockScroll(false);
    };
  }, [open]);

  return (
    <LazyMotion features={loadMotionFeatures} strict>
      <button
        ref={buttonRef}
        type="button"
        className="inline-flex size-12 items-center justify-center rounded-full bg-mustard outline-ink lg:hidden"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen((v) => !v)}
      >
        {open ? <CloseIcon size={22} /> : <MenuIcon size={22} />}
      </button>

      <AnimatePresence>
        {open && (
          <m.div
            id={panelId}
            key="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Site menu"
            className="fixed inset-x-3 top-[84px] bottom-3 z-[60] overflow-y-auto rounded-[28px] bg-white px-4 pt-5 pb-8 shadow-[var(--shadow-sticker-lg)] lg:hidden"
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
          >
            <nav aria-label="Mobile">
              <ul className="flex flex-col gap-2">
                {items.map((item, i) => (
                  <li key={item.href}>
                    <Link
                      ref={i === 0 ? firstLinkRef : undefined}
                      href={item.href}
                      onClick={() => setOpen(false)}
                      className="flex min-h-14 items-center justify-between rounded-2xl bg-cream px-5 font-display text-2xl tracking-wide uppercase"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="mt-8 grid gap-3">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-14 items-center justify-center gap-2 rounded-full bg-mustard px-6 text-lg font-bold outline-ink"
              >
                <WhatsAppIcon size={22} /> Order on WhatsApp
              </a>
              <a
                href={phoneHref}
                className="inline-flex min-h-14 items-center justify-center gap-2 rounded-full bg-white px-6 text-lg font-bold outline-ink"
              >
                <PhoneIcon size={20} /> Call {phone}
              </a>
            </div>
          </m.div>
        )}
      </AnimatePresence>
    </LazyMotion>
  );
}
