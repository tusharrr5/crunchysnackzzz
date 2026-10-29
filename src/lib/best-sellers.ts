/** Best sellers, in the order the hero shows them. Their product cards get a "Best seller" badge. */
export const BEST_SELLER_SLUGS = ["nachos", "chakli", "layers-mathri", "dry-fruit-laddu"] as const;

export function isBestSeller(slug: string): boolean {
  return (BEST_SELLER_SLUGS as readonly string[]).includes(slug);
}
