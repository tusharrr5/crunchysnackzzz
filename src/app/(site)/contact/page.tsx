import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/json-ld";
import { Breadcrumbs } from "@/components/site/breadcrumbs";
import { ContactBlock } from "@/components/site/contact-block";
import { SnackSlot } from "@/components/site/section-heading";
import { getCatalog, getSiteSettings } from "@/lib/data/public";
import { formatAddress, leadDaysLabel } from "@/lib/format";
import { localBusinessSchema } from "@/lib/jsonld";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Contact Crunchy Snackzzz | Snacks & Sweets in Katni, MP",
  description:
    "Call or WhatsApp Crunchy Snackzzz in Sant Nagar, Sidh Baba Colony, Katni. Get directions, opening hours and order namkeen, mathri and sweets.",
  path: "/contact",
});

export default async function ContactPage() {
  const [settings, catalog] = await Promise.all([getSiteSettings(), getCatalog()]);
  const images = catalog.products.flatMap((p) => p.images.slice(0, 1).map((i) => i.url)).slice(0, 5);

  return (
    <>
      <section className="relative mx-3 mt-4 max-w-7xl overflow-hidden rounded-[32px] bg-hero text-hero-fg shadow-[var(--shadow-sticker)] sm:mx-4 sm:mt-6 sm:rounded-[44px] min-[1312px]:mx-auto" aria-labelledby="contact-title">
        <div className="bg-dots pointer-events-none absolute inset-0 opacity-60" aria-hidden />
        <div className="container-page relative pt-5 pb-14">
          <Breadcrumbs
            items={[
              { name: "Home", path: "/" },
              { name: "Contact", path: "/contact" },
            ]}
          />
          <div className="mt-4 flex items-center gap-3">
            <h1 id="contact-title" className="text-[2.6rem] leading-[0.95] uppercase sm:text-6xl lg:text-7xl">
              Contact Crunchy Snackzzz
            </h1>
            <SnackSlot kind="peanut" className="size-14 sm:size-20" />
          </div>
          <p className="mt-5 max-w-3xl text-lg sm:text-xl">
            Crunchy Snackzzz is a homemade snack shop at {formatAddress(settings)}. Message us on WhatsApp to place an
            order, check pickup timings or ask about delivery to your area.
          </p>
        </div>
      </section>

      <section className="py-14" aria-label="Contact details and map">
        <div className="container-page">
          <ContactBlock settings={settings} />
        </div>
      </section>

      <section className="mx-3 rounded-[32px] sm:mx-4 sm:rounded-[44px] bg-peach py-14" aria-labelledby="serving-title">
        <div className="container-page max-w-3xl">
          <h2 id="serving-title" className="text-3xl font-extrabold">
            Made fresh for every order
          </h2>
          <p className="mt-4 text-lg text-muted">
            From everyday tea-time namkeen to Diwali sweets and festive gift hampers, everything is homemade in our kitchen
            after you order — never with palm oil.{" "}
            {settings.orderLeadDays > 0 && <>Please order at least {leadDaysLabel(settings.orderLeadDays)} ahead. </>}
            Tell us what you need, how much and when, and we&apos;ll reply on WhatsApp with prices and the easiest way to
            get your order to you.
          </p>
        </div>
      </section>

      <JsonLd data={localBusinessSchema(settings, images)} />
    </>
  );
}
