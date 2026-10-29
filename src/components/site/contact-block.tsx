import { ClockIcon, DirectionsIcon, MapPinIcon, PhoneIcon, WhatsAppIcon } from "@/components/icons";
import { buttonClasses } from "@/components/ui/button";
import type { SiteSettings } from "@/lib/data/types";
import { directionsUrl, formatAddress, formatOpeningHours, mapEmbedUrl, mapSearchUrl, phoneHref } from "@/lib/format";
import { BRAND_NAME } from "@/lib/seo-defaults";
import { GENERAL_ORDER_MESSAGE, whatsappLink } from "@/lib/whatsapp";

/** Name, address, phone, hours, map and directions — identical wherever it appears. */
export function ContactBlock({ settings }: { settings: SiteSettings }) {
  const hours = formatOpeningHours(settings.openingHours);
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.3fr]">
      <div className="rounded-3xl bg-white p-6 sticker sm:p-8">
        <address className="space-y-5 not-italic">
          <div className="flex gap-4">
            <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-mustard sticker-sm">
              <MapPinIcon />
            </span>
            <div>
              <p className="font-bold">{BRAND_NAME}</p>
              <p className="text-muted">{formatAddress(settings)}</p>
            </div>
          </div>
          <div className="flex gap-4">
            <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-teal sticker-sm">
              <PhoneIcon />
            </span>
            <div>
              <p className="font-bold">Phone &amp; WhatsApp</p>
              <a href={phoneHref(settings.phone)} className="inline-flex min-h-11 items-center text-lg font-semibold underline-offset-4 hover:underline">
                {settings.phone}
              </a>
            </div>
          </div>
          <div className="flex gap-4">
            <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-pink sticker-sm">
              <ClockIcon />
            </span>
            <div>
              <p className="font-bold">Opening hours</p>
              {hours.length ? (
                <ul className="text-muted">
                  {hours.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-muted">Message us on WhatsApp for today&apos;s timings.</p>
              )}
            </div>
          </div>
        </address>
        <div className="mt-7 grid gap-3 sm:grid-cols-2">
          <a
            href={whatsappLink(settings.whatsappNumber, GENERAL_ORDER_MESSAGE)}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonClasses("whatsapp", "md")}
          >
            <WhatsAppIcon size={20} /> WhatsApp us
          </a>
          <a href={phoneHref(settings.phone)} className={buttonClasses("outline", "md")}>
            <PhoneIcon size={18} /> Call now
          </a>
          <a
            href={directionsUrl(settings)}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonClasses("mustard", "md", "sm:col-span-2")}
          >
            <DirectionsIcon size={18} /> Get directions
          </a>
        </div>
      </div>
      <div className="relative min-h-[320px] overflow-hidden rounded-3xl bg-teal-soft sticker">
        <iframe
          title={`Map showing ${BRAND_NAME} in ${settings.city}`}
          src={mapEmbedUrl(settings)}
          width="600"
          height="450"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="absolute inset-0 h-full w-full border-0"
          allowFullScreen
        />
        <div className="absolute top-3 left-3 max-w-[85%] rounded-2xl bg-white/95 px-4 py-2.5 shadow-[var(--shadow-sticker-sm)] ring-2 ring-ink">
          <p className="font-display text-lg leading-tight font-extrabold">📍 {BRAND_NAME}</p>
          <p className="text-xs text-muted">{settings.address}</p>
          <a
            href={mapSearchUrl(settings)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center text-xs font-bold text-pink-ink underline underline-offset-2"
          >
            Open in Google Maps
          </a>
        </div>
      </div>
    </div>
  );
}
