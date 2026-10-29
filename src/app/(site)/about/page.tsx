import type { Metadata } from "next";
import Link from "next/link";
import { WhatsAppIcon } from "@/components/icons";
import { Breadcrumbs } from "@/components/site/breadcrumbs";
import { SectionHeading, SnackSlot } from "@/components/site/section-heading";
import { buttonClasses } from "@/components/ui/button";
import { ABOUT } from "@/content/catalog";
import { getCatalog, getSiteSettings } from "@/lib/data/public";
import { formatAddress } from "@/lib/format";
import { pageMetadata } from "@/lib/metadata";
import { GENERAL_ORDER_MESSAGE, whatsappLink } from "@/lib/whatsapp";

export const metadata: Metadata = pageMetadata({
  title: "About Crunchy Snackzzz | Namkeen & Sweets Brand in Katni",
  description:
    "Meet Crunchy Snackzzz — a Katni snack brand from Sant Nagar, Sidh Baba Colony, serving namkeen, mathri and Indian sweets with easy WhatsApp ordering.",
  path: "/about",
});

export default async function AboutPage() {
  const [settings, { categories }] = await Promise.all([getSiteSettings(), getCatalog()]);

  return (
    <>
      <section className="relative mx-3 mt-4 max-w-7xl overflow-hidden rounded-[32px] bg-hero text-hero-fg shadow-[var(--shadow-sticker)] sm:mx-4 sm:mt-6 sm:rounded-[44px] min-[1312px]:mx-auto" aria-labelledby="about-title">
        <div className="bg-dots pointer-events-none absolute inset-0 opacity-60" aria-hidden />
        <div className="container-page relative pt-5 pb-14">
          <Breadcrumbs
            items={[
              { name: "Home", path: "/" },
              { name: "About", path: "/about" },
            ]}
          />
          <div className="mt-4 flex items-center gap-3">
            <h1 id="about-title" className="text-[2.6rem] leading-[0.95] uppercase sm:text-6xl lg:text-7xl">
              About Crunchy Snackzzz
            </h1>
            <SnackSlot kind="laddu" className="size-14 sm:size-20" />
          </div>
          <p className="mt-5 max-w-2xl text-xl">{ABOUT.heading} — homemade namkeen, mathri and sweets, made fresh to order with no palm oil.</p>
        </div>
      </section>

      <section className="py-16" aria-labelledby="story-title">
        <div className="container-page grid gap-10 lg:grid-cols-[1.5fr_1fr]">
          <div>
            <SectionHeading id="story-title" title="Our story" snack="chakli" />
            <div className="space-y-5 text-lg text-muted">
              {ABOUT.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </div>
          <aside className="h-fit rounded-3xl bg-mustard-soft p-6 sticker" aria-labelledby="what-we-make">
            <h2 id="what-we-make" className="text-2xl font-extrabold">
              What we make
            </h2>
            <ul className="mt-4 grid gap-2">
              {categories.map((c) => (
                <li key={c.id}>
                  <Link
                    href={`/category/${c.slug}`}
                    className="flex min-h-12 items-center justify-between rounded-2xl bg-white px-4 font-bold sticker-sm press"
                  >
                    {c.name} <span aria-hidden>→</span>
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mt-6 text-sm text-muted">{formatAddress(settings)}</p>
          </aside>
        </div>
      </section>

      <section className="mx-3 rounded-[32px] sm:mx-4 sm:rounded-[44px] bg-teal-soft py-16 text-center" aria-labelledby="cta-title">
        <div className="container-page">
          <h2 id="cta-title" className="text-3xl font-extrabold sm:text-4xl">
            Hungry already?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-lg text-muted">
            Browse the menu or message us — we&apos;ll help you pick the perfect snacks for tea-time, guests or festivals.
          </p>
          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/products" className={buttonClasses("mustard", "lg")}>
              Browse all snacks
            </Link>
            <a
              href={whatsappLink(settings.whatsappNumber, GENERAL_ORDER_MESSAGE)}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClasses("whatsapp", "lg")}
            >
              <WhatsAppIcon size={22} /> Order on WhatsApp
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
