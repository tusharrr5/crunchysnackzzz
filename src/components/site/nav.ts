import type { Category } from "@/lib/data/types";

export interface NavItem {
  href: string;
  label: string;
}

/** Main navigation. "Snacks" is the namkeen category, matching the brand's wording. */
export function buildNav(categories: Category[]): NavItem[] {
  const categoryItems = categories.map((c) => ({
    href: `/category/${c.slug}`,
    label: c.slug === "namkeen" ? "Snacks" : c.name,
  }));
  return [
    ...categoryItems,
    { href: "/about", label: "About" },
    { href: "/#how-to-order", label: "How to Order" },
    { href: "/contact", label: "Contact" },
  ];
}
