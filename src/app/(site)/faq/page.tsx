import type { Metadata } from "next";
import { WhatsAppIcon } from "@/components/icons";
import { JsonLd } from "@/components/seo/json-ld";
import { Breadcrumbs } from "@/components/site/breadcrumbs";
import { FaqList } from "@/components/site/faq-list";
import { SnackSlot } from "@/components/site/section-heading";
import { buttonClasses } from "@/components/ui/button";
import { getFaqs, getSiteSettings } from "@/lib/data/public";
import { faqSchema } from "@/lib/jsonld";
import { pageMetadata } from "@/lib/metadata";
import { GENERAL_ORDER_MESSAGE, whatsappLink } from "@/lib/whatsapp";

export const metadata: Metadata = pageMetadata({
  title: "Snack Ordering FAQs | Crunchy Snackzzz, Katni",
  description:
    "How to order namkeen, mathri and sweets from Crunchy Snackzzz in Katni, delivery areas, shelf life, payment and bulk or festive orders — answered.",
  path: "/faq",
});

export default async function FaqPage() {
  const [faqs, settings] = await Promise.all([getFaqs(), getSiteSettings()]);

  return (
    <>
      <section className="relative mx-3 mt-4 max-w-7xl overflow-hidden rounded-[32px] bg-hero text-hero-fg shadow-[var(--shadow-sticker)] sm:mx-4 sm:mt-6 sm:rounded-[44px] min-[1312px]:mx-auto" aria-labelledby="faq-title">
        <div className="bg-dots pointer-events-none absolute inset-0 opacity-60" aria-hidden />
        <div className="container-page relative pt-5 pb-14">
          <Breadcrumbs
            items={[
              { name: "Home", path: "/" },
              { name: "FAQs", path: "/faq" },
            ]}
          />
          <div className="mt-4 flex items-center gap-3">
            <h1 id="faq-title" className="text-[2.6rem] leading-[0.95] uppercase sm:text-6xl lg:text-7xl">
              Frequently Asked Questions
            </h1>
            <SnackSlot kind="cashew" className="size-14 sm:size-20" />
          </div>
          <p className="mt-5 max-w-2xl text-lg sm:text-xl">
            Everything you need to know about ordering snacks and sweets from Crunchy Snackzzz in Katni.
          </p>
        </div>
      </section>

      <section className="py-14" aria-label="Questions and answers">
        <div className="container-page max-w-3xl">
          {faqs.length ? (
            <FaqList faqs={faqs} headingLevel="h2" />
          ) : (
            <p className="rounded-3xl bg-white p-8 text-center sticker">FAQs are coming soon. Message us on WhatsApp with any question!</p>
          )}
          <div className="mt-10 rounded-3xl bg-mustard-soft p-6 text-center sticker">
            <p className="font-display text-2xl font-bold">Still have a question?</p>
            <a
              href={whatsappLink(settings.whatsappNumber, GENERAL_ORDER_MESSAGE)}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClasses("whatsapp", "md", "mt-4")}
            >
              <WhatsAppIcon size={20} /> Ask us on WhatsApp
            </a>
          </div>
        </div>
      </section>

      {faqs.length > 0 && <JsonLd data={faqSchema(faqs)} />}
    </>
  );
}
