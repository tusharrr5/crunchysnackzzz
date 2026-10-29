import type { DayCode, OpeningHoursRow, SiteSettings } from "./data/types";

const rupees = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

export function formatPrice(price: number | null | undefined): string {
  return typeof price === "number" ? rupees.format(price) : "Ask for price";
}

export function phoneHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

// ---------------------------------------------------------------------------
// Name, address & phone — written identically everywhere (local SEO "NAP")
// ---------------------------------------------------------------------------

type AddressFields = Pick<SiteSettings, "address" | "city" | "region" | "postalCode">;

export function formatAddress(s: AddressFields): string {
  const regionPart = s.postalCode ? `${s.region} ${s.postalCode}` : s.region;
  return `${s.address}, ${s.city}, ${regionPart}, India`;
}

type MapFields = AddressFields & Pick<SiteSettings, "latitude" | "longitude">;

function mapQuery(s: MapFields): string {
  if (s.latitude !== null && s.longitude !== null) return `${s.latitude},${s.longitude}`;
  return `Crunchy Snackzzz, ${formatAddress(s)}`;
}

/** Embedded map with a pin on the exact coordinates (the shop name is shown in a label over the map). */
export function mapEmbedUrl(s: MapFields): string {
  return `https://maps.google.com/maps?q=${encodeURIComponent(mapQuery(s))}&z=17&hl=en&output=embed`;
}

export function mapSearchUrl(s: MapFields): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery(s))}`;
}

export function directionsUrl(s: MapFields): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(mapQuery(s))}`;
}

// ---------------------------------------------------------------------------
// Made-to-order notice
// ---------------------------------------------------------------------------

export function leadDaysLabel(days: number): string {
  return `${days} ${days === 1 ? "day" : "days"}`;
}

/** "Please order at least 2 days in advance…" — null when the notice is switched off (0 days). */
export function orderNotice(days: number): string | null {
  if (days <= 0) return null;
  return `Please order at least ${leadDaysLabel(days)} in advance — we don't keep ready stock, every order is made fresh for you.`;
}

// ---------------------------------------------------------------------------
// Opening hours
// ---------------------------------------------------------------------------

export const DAYS: { code: DayCode; short: string; long: string; schema: string }[] = [
  { code: "Mo", short: "Mon", long: "Monday", schema: "https://schema.org/Monday" },
  { code: "Tu", short: "Tue", long: "Tuesday", schema: "https://schema.org/Tuesday" },
  { code: "We", short: "Wed", long: "Wednesday", schema: "https://schema.org/Wednesday" },
  { code: "Th", short: "Thu", long: "Thursday", schema: "https://schema.org/Thursday" },
  { code: "Fr", short: "Fri", long: "Friday", schema: "https://schema.org/Friday" },
  { code: "Sa", short: "Sat", long: "Saturday", schema: "https://schema.org/Saturday" },
  { code: "Su", short: "Sun", long: "Sunday", schema: "https://schema.org/Sunday" },
];

function to12h(time: string): string {
  const [h, m] = time.split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  const hour = h % 12 === 0 ? 12 : h % 12;
  return `${hour}:${String(m).padStart(2, "0")} ${suffix}`;
}

function dayRangeLabel(days: DayCode[]): string {
  const idx = DAYS.map((d) => d.code)
    .map((code, i) => (days.includes(code) ? i : -1))
    .filter((i) => i >= 0);
  if (idx.length === 7) return "Every day";
  const contiguous = idx.every((v, i) => i === 0 || v === idx[i - 1] + 1);
  if (contiguous && idx.length > 2) return `${DAYS[idx[0]].short}–${DAYS[idx[idx.length - 1]].short}`;
  return idx.map((i) => DAYS[i].short).join(", ");
}

export function formatOpeningHours(rows: OpeningHoursRow[]): string[] {
  return rows.map((r) => `${dayRangeLabel(r.days)}: ${to12h(r.opens)} – ${to12h(r.closes)}`);
}
