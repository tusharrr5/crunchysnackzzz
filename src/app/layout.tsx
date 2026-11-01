import type { Metadata, Viewport } from "next";
import { DM_Sans, Passion_One } from "next/font/google";
import { BRAND } from "@/content/catalog";
import { getSiteSettings } from "@/lib/data/public";
import { IS_PREVIEW_DEPLOYMENT, SITE_URL } from "@/lib/env";
import { BRAND_NAME } from "@/lib/seo-defaults";
import "./globals.css";

// Two self-hosted font families (downloaded at build time, served from our domain).
const display = Passion_One({
  subsets: ["latin"],
  variable: "--font-passion",
  display: "swap",
  weight: ["400", "700"],
});

const sans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#FBF6F0",
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
};

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const title = settings.defaultMetaTitle || BRAND.defaultMetaTitle;
  const description = settings.defaultMetaDescription || BRAND.defaultMetaDescription;

  return {
    metadataBase: new URL(SITE_URL),
    title: { default: title, template: `%s | ${BRAND_NAME}` },
    description,
    applicationName: BRAND_NAME,
    creator: BRAND_NAME,
    publisher: BRAND_NAME,
    category: "food",
    formatDetection: { telephone: false, address: false, email: false },
    robots: IS_PREVIEW_DEPLOYMENT
      ? { index: false, follow: false }
      : {
          index: true,
          follow: true,
          googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
        },
    ...(settings.googleSiteVerification ? { verification: { google: settings.googleSiteVerification.split(" ") } } : {}),
    openGraph: { siteName: BRAND_NAME, locale: "en_IN", type: "website", title, description, url: "/" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const settings = await getSiteSettings();
  return (
    <html
      lang="en-IN"
      data-scroll-behavior="smooth"
      data-festive={settings.festiveMode ? "true" : undefined}
      className={`${display.variable} ${sans.variable}`}
      suppressHydrationWarning
    >
      <body className="flex min-h-dvh flex-col">{children}</body>
    </html>
  );
}
