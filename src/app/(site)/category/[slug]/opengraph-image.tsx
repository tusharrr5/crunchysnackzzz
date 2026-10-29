import { getCatalog, getCategoryBySlug } from "@/lib/data/public";
import { OG_SIZE, renderOgImage } from "@/lib/og";

export const alt = "Crunchy Snackzzz category";
export const size = OG_SIZE;
export const contentType = "image/png";

export async function generateStaticParams() {
  const { categories } = await getCatalog();
  return categories.map((c) => ({ slug: c.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  return renderOgImage({
    eyebrow: "Shop online · Order on WhatsApp",
    title: category ? `Homemade ${category.name}` : "Homemade Snacks & Sweets",
    subtitle: category ? "Order online from Crunchy Snackzzz" : null,
    image: category?.imageUrl,
  });
}
