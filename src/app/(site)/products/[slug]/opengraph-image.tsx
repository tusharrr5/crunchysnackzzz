import { getCatalog, getProductBySlug } from "@/lib/data/public";
import { OG_SIZE, renderOgImage } from "@/lib/og";

export const alt = "Crunchy Snackzzz product";
export const size = OG_SIZE;
export const contentType = "image/png";

export async function generateStaticParams() {
  const { products } = await getCatalog();
  return products.map((p) => ({ slug: p.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) {
    return renderOgImage({ eyebrow: "Crunchy Snackzzz", title: "Homemade Snacks & Sweets" });
  }
  const prices = product.variants.map((v) => v.price).filter((p): p is number => typeof p === "number");
  // "Rs." rather than "₹": the bundled share-image font has no rupee glyph.
  const eyebrow = prices.length
    ? `${product.category.name} · from Rs. ${Math.min(...prices).toLocaleString("en-IN")}`
    : product.category.name;
  return renderOgImage({
    eyebrow,
    title: product.name,
    subtitle: product.tagline,
    image: product.images[0]?.url,
  });
}
