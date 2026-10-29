import { ArrowRightIcon, ClockIcon, TruckIcon, WhatsAppIcon } from "@/components/icons";
import { type BestSeller, BestSellersShowcase } from "./best-sellers-showcase";
import { leadDaysLabel } from "@/lib/format";
import { GENERAL_ORDER_MESSAGE, whatsappLink } from "@/lib/whatsapp";

interface Props {
  whatsappNumber: string;
  festive: boolean;
  orderLeadDays: number;
  bestSellers: BestSeller[];
}

function Sticker({ children, className }: { children: string; className: string }) {
  return (
    <span
      aria-hidden
      className={`pointer-events-none absolute z-20 items-center rounded-full px-3.5 py-1 font-display text-base tracking-wide uppercase shadow-[var(--shadow-sticker-sm)] select-none outline-ink sm:px-5 sm:py-1.5 sm:text-2xl ${/\bhidden\b/.test(className) ? "" : "flex"} ${className}`}
    >
      {children}
    </span>
  );
}

/**
 * Hero in the style of the reference: a big rounded card, a huge headline with
 * tilted sticker badges, and the best sellers taking turns on a yellow block.
 * The H1 is server-rendered text; the first best-seller photo is the only
 * preloaded image.
 */
export function Hero({ whatsappNumber, festive, orderLeadDays, bestSellers }: Props) {
  const waHref = whatsappLink(whatsappNumber, GENERAL_ORDER_MESSAGE);

  return (
    <section aria-labelledby="hero-title" className="px-3 pt-4 sm:px-4 sm:pt-6">
      <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[32px] bg-hero text-hero-fg shadow-[var(--shadow-sticker)] sm:rounded-[44px]">
        <div className="bg-dots pointer-events-none absolute inset-0 opacity-40" aria-hidden />

        <div className="relative px-5 pt-10 pb-8 text-center sm:px-10 sm:pt-14 lg:px-14 lg:pt-16 lg:pb-14 lg:text-left">
          {/* Headline */}
          <div className="relative">
            <Sticker className="top-[-2.1rem] left-[4%] -rotate-[7deg] bg-teal text-ink sm:top-[-2.6rem] sm:left-[10%] lg:top-[-1rem] lg:left-[14%]">
              Homemade
            </Sticker>
            <Sticker className="top-[-1rem] right-[3%] hidden rotate-[7deg] bg-pink text-ink lg:flex">Crunchy</Sticker>
            <h1 id="hero-title" className="uppercase">
              <span className="block text-[4.3rem] leading-[0.84] tracking-tight sm:text-[6.5rem] lg:text-[clamp(6rem,9.4vw,9.25rem)]">
                Crunchy Snackzzz
              </span>
              <span className="mt-5 block text-[1.65rem] leading-[1.02] text-hero-accent sm:text-[2.4rem] lg:mt-7 lg:max-w-[52%] lg:text-[2.9rem]">
                Homemade namkeen, mathri &amp; sweets, made fresh to order
              </span>
            </h1>
          </div>

          <div className="mt-7 grid items-center gap-8 lg:mt-0 lg:grid-cols-2 lg:gap-10">
            {/* Best sellers */}
            <div className="relative mx-auto w-full max-w-[540px] lg:order-2 lg:-mt-24 lg:max-w-none">
              <BestSellersShowcase items={bestSellers} />
              <Sticker className="-top-3 right-[3%] rotate-[6deg] bg-mustard-soft text-ink">No palm oil</Sticker>
            </div>

            {/* Copy + actions */}
            <div className="lg:order-1">
              <p className="mx-auto max-w-xl text-lg text-muted sm:text-xl lg:mx-0">
                {festive ? "Festive specials are here! " : ""}Masaledar namkeen, flaky mathri and festive Indian sweets —
                homemade in our kitchen with no palm oil, only after you order.
              </p>
              <div className="mt-7 flex items-center justify-center gap-3 lg:justify-start">
                <a
                  href="#products"
                  aria-label="Explore the menu"
                  className="inline-flex size-14 shrink-0 items-center justify-center rounded-full bg-white shadow-[var(--shadow-sticker)] ring-1 ring-ink/10 press"
                >
                  <ArrowRightIcon className="rotate-90" />
                </a>
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="relative inline-flex min-h-14 items-center gap-2.5 rounded-full bg-mustard px-7 font-display text-xl tracking-wide uppercase outline-ink press"
                >
                  <WhatsAppIcon size={22} /> Order now
                </a>
                <a
                  href="#products"
                  className="hidden min-h-14 items-center gap-1 px-2 font-display text-xl tracking-wide uppercase underline-offset-4 hover:underline sm:inline-flex"
                >
                  Explore menu <ArrowRightIcon size={18} />
                </a>
              </div>
              <ul className="mt-6 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm font-semibold lg:justify-start">
                {orderLeadDays > 0 && (
                  <li className="flex items-center gap-1.5">
                    <ClockIcon size={16} /> Order {leadDaysLabel(orderLeadDays)} ahead
                  </li>
                )}
                <li className="flex items-center gap-1.5">
                  <WhatsAppIcon size={16} /> Easy WhatsApp ordering
                </li>
                <li className="flex items-center gap-1.5">
                  <TruckIcon size={16} /> Pickup or delivery
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
