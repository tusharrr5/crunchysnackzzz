import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/admin/admin-shell";
import { SettingsForm } from "@/components/admin/settings-form";
import { loadSettings } from "@/lib/data/admin";
import type { DayCode } from "@/lib/data/types";
import { SITE_URL } from "@/lib/env";
import { PageSkeleton } from "../page-skeleton";

export const metadata: Metadata = { title: "Settings" };

const DAY_CODES = new Set(["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"]);

async function Settings() {
  const s = await loadSettings();
  const hours = Array.isArray(s.opening_hours)
    ? s.opening_hours.flatMap((h) => {
        if (!h || typeof h !== "object" || Array.isArray(h)) return [];
        const days = Array.isArray(h.days) ? h.days.filter((d): d is DayCode => typeof d === "string" && DAY_CODES.has(d)) : [];
        return [{ days, opens: String(h.opens ?? "09:00"), closes: String(h.closes ?? "21:00") }];
      })
    : [];

  return (
    <SettingsForm
      key={s.updated_at}
      siteUrl={SITE_URL}
      defaults={{
        whatsappNumber: `+${s.whatsapp_number}`,
        instagramUrl: s.instagram_url ?? "",
        profileLinks: (s.profile_links ?? []).join("\n"),
        phone: s.phone,
        address: s.address,
        city: s.city,
        region: s.region,
        postalCode: s.postal_code ?? "",
        latitude: s.latitude === null ? "" : String(s.latitude),
        longitude: s.longitude === null ? "" : String(s.longitude),
        priceRange: s.price_range ?? "",
        openingHours: hours,
        bannerText: s.banner_text ?? "",
        bannerEnabled: s.banner_enabled,
        festiveMode: s.festive_mode,
        orderLeadDays: String(s.order_lead_days ?? 2),
        googleSiteVerification: s.google_site_verification ?? "",
        defaultMetaTitle: s.default_meta_title ?? "",
        defaultMetaDescription: s.default_meta_description ?? "",
      }}
    />
  );
}

export default function SettingsPage() {
  return (
    <>
      <PageHeader title="Settings" description="Business details, banner, festive mode and SEO defaults." />
      <Suspense fallback={<PageSkeleton />}>
        <Settings />
      </Suspense>
    </>
  );
}
