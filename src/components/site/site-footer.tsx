import { cacheLife } from "next/cache";
import Link from "next/link";
import { LogoLink } from "@/components/brand/logo";
import { ClockIcon, InstagramIcon, MapPinIcon, PhoneIcon, WhatsAppIcon } from "@/components/icons";
import type { Category, SiteSettings } from "@/lib/data/types";
import { directionsUrl, formatAddress, formatOpeningHours, phoneHref } from "@/lib/format";
import { BRAND_NAME } from "@/lib/seo-defaults";
import { GENERAL_ORDER_MESSAGE, whatsappLink } from "@/lib/whatsapp";

async function CopyrightYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}

const linkClass =
  "inline-flex min-h-11 items-center text-footer-fg/85 underline-offset-4 transition-colors hover:text-footer-accent hover:underline";

export function SiteFooter({ settings, categories }: { settings: SiteSettings; categories: Category[] }) {
  const hours = formatOpeningHours(settings.openingHours);
  const waHref = whatsappLink(settings.whatsappNumber, GENERAL_ORDER_MESSAGE);

  return (
    <footer className="mt-16 rounded-t-[36px] bg-footer text-footer-fg sm:rounded-t-[48px]">
      <div className="container-page grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.4fr]">
        <div>
          <LogoLink inverted />
          <p className="mt-4 max-w-xs text-footer-fg/85">
            Homemade namkeen, mathri and Indian sweets — made fresh to order, with no palm oil. Pick your favourites and
            order in seconds on WhatsApp.
          </p>
          <div className="mt-5 flex gap-3">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Chat with Crunchy Snackzzz on WhatsApp"
              className="inline-flex size-11 items-center justify-center rounded-full bg-whatsapp text-ink"
            >
              <WhatsAppIcon size={22} />
            </a>
            {settings.instagramUrl && (
              <a
                href={settings.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Follow Crunchy Snackzzz on Instagram"
                className="inline-flex size-11 items-center justify-center rounded-full bg-pink text-ink"
              >
                <InstagramIcon size={22} />
              </a>
            )}
          </div>
        </div>

        <nav aria-labelledby="footer-shop">
          <p id="footer-shop" className="font-display text-lg font-bold text-footer-accent">
            Shop
          </p>
          <ul className="mt-3">
            {categories.map((c) => (
              <li key={c.id}>
                <Link href={`/category/${c.slug}`} className={linkClass}>
                  {c.name}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/products" className={linkClass}>
                All snacks &amp; sweets
              </Link>
            </li>
          </ul>
        </nav>

        <nav aria-labelledby="footer-company">
          <p id="footer-company" className="font-display text-lg font-bold text-footer-accent">
            Crunchy Snackzzz
          </p>
          <ul className="mt-3">
            <li>
              <Link href="/about" className={linkClass}>
                About us
              </Link>
            </li>
            <li>
              <Link href="/#how-to-order" className={linkClass}>
                How to order
              </Link>
            </li>
            <li>
              <Link href="/faq" className={linkClass}>
                FAQs
              </Link>
            </li>
            <li>
              <Link href="/contact" className={linkClass}>
                Contact &amp; directions
              </Link>
            </li>
            <li>
              <Link href="/credits" className={linkClass}>
                Photo credits
              </Link>
            </li>
          </ul>
        </nav>

        <div>
          <p className="font-display text-lg font-bold text-footer-accent">Visit or call us</p>
          <address className="mt-3 space-y-3 not-italic">
            <p className="flex gap-3">
              <MapPinIcon className="mt-0.5 shrink-0 text-footer-accent" />
              <span>
                <strong className="block font-semibold">{BRAND_NAME}</strong>
                {formatAddress(settings)}
              </span>
            </p>
            <p className="flex items-center gap-3">
              <PhoneIcon className="shrink-0 text-footer-accent" />
              <a href={phoneHref(settings.phone)} className={linkClass}>
                {settings.phone}
              </a>
            </p>
            {hours.length > 0 && (
              <div className="flex gap-3">
                <ClockIcon className="mt-0.5 shrink-0 text-footer-accent" />
                <ul>
                  {hours.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </div>
            )}
            <a href={directionsUrl(settings)} target="_blank" rel="noopener noreferrer" className={linkClass}>
              Get directions →
            </a>
          </address>
        </div>
      </div>
      <div className="border-t border-footer-fg/15">
        <div className="container-page flex flex-col gap-2 py-5 text-sm text-footer-fg/75 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © <CopyrightYear /> {BRAND_NAME}. All rights reserved.
          </p>
          <p>No palm oil • Made fresh to order</p>
        </div>
      </div>
    </footer>
  );
}
