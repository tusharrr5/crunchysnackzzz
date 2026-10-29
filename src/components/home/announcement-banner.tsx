import { SparkleIcon, WhatsAppIcon } from "@/components/icons";
import { BULK_ORDER_MESSAGE, whatsappLink } from "@/lib/whatsapp";

export function AnnouncementBanner({ text, whatsappNumber }: { text: string; whatsappNumber: string }) {
  return (
    <section aria-label="Announcement" className="mx-3 mt-4 rounded-[28px] bg-banner text-banner-fg shadow-[var(--shadow-sticker-sm)] sm:mx-4">
      <div className="container-page flex flex-col items-start gap-3 py-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-start gap-3 font-display text-xl leading-snug font-bold sm:text-2xl">
          <SparkleIcon size={26} className="mt-0.5 shrink-0 will-change-transform motion-safe:animate-wiggle" />
          <span>{text}</span>
        </p>
        <a
          href={whatsappLink(whatsappNumber, BULK_ORDER_MESSAGE)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full bg-cream px-5 font-bold text-ink sticker-sm press"
        >
          <WhatsAppIcon size={18} /> Enquire now
        </a>
      </div>
    </section>
  );
}
