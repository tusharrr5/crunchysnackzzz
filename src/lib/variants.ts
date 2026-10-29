/** Pack shown first on cards and product pages: 1kg when there is one, otherwise the first pack. */
export function defaultVariantIndex(labels: string[]): number {
  const i = labels.findIndex((l) => l.trim().toLowerCase() === "1kg");
  return i === -1 ? 0 : i;
}
