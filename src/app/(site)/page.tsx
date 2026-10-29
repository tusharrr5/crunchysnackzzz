import type { Metadata } from "next";
import { AboutSection } from "@/components/home/about-section";
import { AnnouncementBanner } from "@/components/home/announcement-banner";
import { CategoryPills } from "@/components/home/category-pills";
import { Hero } from "@/components/home/hero";
import { HowToOrder } from "@/components/home/how-to-order";
import { InstagramSection } from "@/components/home/instagram-section";
import { FeaturedCarousel } from "@/components/products/featured-carousel";
import { ProductExplorer } from "@/components/products/product-explorer";
import { JsonLd } from "@/components/seo/json-ld";
import { ContactBlock } from "@/components/site/contact-block";
import { FaqList } from "@/components/site/faq-list";
import { SectionHeading } from "@/components/site/section-heading";
import { ButtonLink } from "@/components/ui/button";
import { BRAND } from "@/content/catalog";
import { BEST_SELLER_SLUGS } from "@/lib/best-sellers";
import { getCatalog, getFaqs, getSiteSettings, toCardData } from "@/lib/data/public";
import { localBusinessSchema } from "@/lib/jsonld";
import { pageMetadata } from "@/lib/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  return pageMetadata({
    title: settings.defaultMetaTitle || BRAND.defaultMetaTitle,
    description: settings.defaultMetaDescription || BRAND.defaultMetaDescription,
    path: "/",
  });
}

export default async function HomePage() {
  const [settings, catalog, faqs] = await Promise.all([getSiteSettings(), getCatalog(), getFaqs()]);
  const cards = catalog.products.map(toCardData);
  const featured = catalog.products.filter((p) => p.isFeatured).map(toCardData);
  const counts = Object.fromEntries(
    catalog.categories.map((c) => [c.slug, catalog.products.filter((p) => p.category.id === c.id).length]),
  );
  const businessImages = catalog.products.flatMap((p) => p.images.slice(0, 1).map((i) => i.url)).slice(0, 5);
  // Best sellers shown in the hero animation (any missing one is simply skipped).
  const bestSellers = BEST_SELLER_SLUGS
    .map((slug) => catalog.products.find((p) => p.slug === slug && p.images[0]))
    .filter((p) => p !== undefined)
    .map((p) => ({
      slug: p.slug,
      name: p.name,
      tagline: p.tagline,
      image: { url: p.images[0].url, alt: p.images[0].alt || p.name },
      variants: p.variants.map((v) => ({ label: v.weightLabel, price: v.price })),
    }));

  return (
    <>
      <Hero
        whatsappNumber={settings.whatsappNumber}
        festive={settings.festiveMode}
        orderLeadDays={settings.orderLeadDays}
        bestSellers={bestSellers}
      />

      {settings.bannerEnabled && settings.bannerText && (
        <AnnouncementBanner text={settings.bannerText} whatsappNumber={settings.whatsappNumber} />
      )}

      <CategoryPills categories={catalog.categories} counts={counts} total={catalog.products.length} />

      {featured.length > 0 && (
        <section aria-labelledby="featured-title" className="mx-3 rounded-[32px] sm:mx-4 sm:rounded-[44px] bg-teal-soft py-16 sm:py-20">
          <div className="container-page">
            <SectionHeading
              id="featured-title"
              eyebrow="Featured"
              title="Our featured picks"
              intro="Snacks and sweets we think you'll love — perfect for tea-time, parties and festive gifting."
              snack="laddu"
            />
            <FeaturedCarousel products={featured} whatsappNumber={settings.whatsappNumber} />
          </div>
        </section>
      )}

      <section id="products" aria-labelledby="products-title" className="scroll-mt-24 py-16 sm:py-20">
        <div className="container-page">
          <SectionHeading
            id="products-title"
            eyebrow="Full menu"
            title="Order namkeen, mathri & sweets online"
            intro="Search the full menu, filter by category and tap to order on WhatsApp."
            snack="cashew"
          />
          <ProductExplorer
            products={cards}
            categories={catalog.categories.map((c) => ({ slug: c.slug, name: c.name }))}
            whatsappNumber={settings.whatsappNumber}
          />
        </div>
      </section>

      <HowToOrder whatsappNumber={settings.whatsappNumber} orderLeadDays={settings.orderLeadDays} />

      <AboutSection />

      {faqs.length > 0 && (
        <section aria-labelledby="faq-title" className="mx-3 rounded-[32px] sm:mx-4 sm:rounded-[44px] bg-mustard-soft py-16 sm:py-20">
          <div className="container-page grid gap-10 lg:grid-cols-[1fr_1.6fr]">
            <div>
              <SectionHeading
                id="faq-title"
                eyebrow="Questions?"
                title="Frequently asked questions"
                intro="Ordering, homemade & no palm oil, delivery and festive orders — answered."
                snack="peanut"
              />
              <ButtonLink href="/faq" variant="outline">
                See all FAQs
              </ButtonLink>
            </div>
            <FaqList faqs={faqs.slice(0, 5)} />
          </div>
        </section>
      )}

      <InstagramSection instagramUrl={settings.instagramUrl} products={cards} />

      <section id="contact" aria-labelledby="contact-title" className="scroll-mt-24 py-16 sm:py-20">
        <div className="container-page">
          <SectionHeading
            id="contact-title"
            eyebrow="Find us"
            title="Visit or message us"
            intro="Pick up your order from Sant Nagar, Sidh Baba Colony, or message us to arrange delivery."
            snack="mathri"
          />
          <ContactBlock settings={settings} />
        </div>
      </section>

      <JsonLd data={localBusinessSchema(settings, businessImages)} />
    </>
  );
}
