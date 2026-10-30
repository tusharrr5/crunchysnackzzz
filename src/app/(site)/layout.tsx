import { Analytics } from "@vercel/analytics/next";
import { Suspense } from "react";
import { CartDrawer } from "@/components/cart/cart-drawer";
import { FloatingWhatsApp } from "@/components/site/floating-whatsapp";
import { SiteEnhancements } from "@/components/site/site-enhancements";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { JsonLd } from "@/components/seo/json-ld";
import { getCatalog, getSiteSettings } from "@/lib/data/public";
import { siteGraph } from "@/lib/jsonld";

/**
 * Every public page must be fully static HTML — including product pages added
 * after the last deploy, whose first request waits for the complete page
 * instead of streaming a placeholder. Great for crawlers and Core Web Vitals.
 */
export const ensureStatic = "navigation";

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const [settings, { categories }] = await Promise.all([getSiteSettings(), getCatalog()]);

  return (
    <>
      <a
        href="#main"
        className="sr-only z-[70] rounded-full bg-ink px-5 py-3 font-bold text-cream focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <SiteHeader settings={settings} categories={categories} />
      <main id="main" className="flex-1">
        {children}
      </main>
      <SiteFooter settings={settings} categories={categories} />
      <FloatingWhatsApp number={settings.whatsappNumber} />
      <CartDrawer whatsappNumber={settings.whatsappNumber} orderLeadDays={settings.orderLeadDays} />
      <JsonLd data={siteGraph(settings)} />
      <SiteEnhancements />
      {/* Vercel Web Analytics: cookie-free visitor counts for public pages only (not /admin). */}
      <Suspense>
        <Analytics />
      </Suspense>
    </>
  );
}
