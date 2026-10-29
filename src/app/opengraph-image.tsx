import { renderOgImage, OG_SIZE } from "@/lib/og";

export const alt = "Crunchy Snackzzz — homemade namkeen, mathri and Indian sweets";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image() {
  return renderOgImage({
    eyebrow: "Order on WhatsApp",
    title: "Homemade Namkeen, Mathri & Sweets",
    subtitle: "Made fresh to order · No palm oil",
    image: "/brand/og-snacks.webp",
  });
}
