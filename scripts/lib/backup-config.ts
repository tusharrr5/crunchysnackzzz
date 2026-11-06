/** Tables and bucket covered by `npm run backup` / `npm run restore:backup`, in restore order (parents first). */
export const BACKUP_TABLES = [
  { name: "categories", key: "id" },
  { name: "products", key: "id" },
  { name: "product_variants", key: "id" },
  { name: "product_images", key: "id" },
  { name: "faqs", key: "id" },
  { name: "site_settings", key: "id" },
  { name: "redirects", key: "id" },
  { name: "admins", key: "user_id" },
] as const;

export const BUCKET = "product-images";
