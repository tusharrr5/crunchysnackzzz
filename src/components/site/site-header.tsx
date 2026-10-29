import { LogoLink } from "@/components/brand/logo";
import { CartButton } from "@/components/cart/cart-button";
import type { Category, SiteSettings } from "@/lib/data/types";
import { phoneHref } from "@/lib/format";
import { GENERAL_ORDER_MESSAGE, whatsappLink } from "@/lib/whatsapp";
import { MobileMenu } from "./mobile-menu";
import { buildNav } from "./nav";
import { NavLinks } from "./nav-links";

/** Floating, rounded header bar (sticky). No backdrop blur — it is costly while scrolling on phones. */
export function SiteHeader({ settings, categories }: { settings: SiteSettings; categories: Category[] }) {
  const items = buildNav(categories);
  const waHref = whatsappLink(settings.whatsappNumber, GENERAL_ORDER_MESSAGE);

  return (
    <header className="sticky top-0 z-40 px-3 pt-2 sm:px-4 sm:pt-3">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 rounded-full bg-white/95 pr-2 pl-3 shadow-[var(--shadow-sticker)] ring-1 ring-ink/5 sm:pl-4 lg:h-[68px]">
        <LogoLink />
        <nav aria-label="Main" className="hidden lg:block">
          <NavLinks items={items} />
        </nav>
        <div className="flex items-center gap-2">
          <CartButton />
          <MobileMenu items={items} whatsappHref={waHref} phone={settings.phone} phoneHref={phoneHref(settings.phone)} />
        </div>
      </div>
    </header>
  );
}
