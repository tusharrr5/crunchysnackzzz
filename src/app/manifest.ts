import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Crunchy Snackzzz — Homemade Namkeen, Mathri & Sweets",
    short_name: "Crunchy Snackzzz",
    description: "Homemade namkeen, mathri and Indian sweets, made fresh to order with no palm oil. Order on WhatsApp.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#FFF7F0",
    theme_color: "#FBE3CF",
    lang: "en-IN",
    categories: ["food", "shopping"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
