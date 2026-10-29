/** Cache tags shared by the public data layer and the admin server actions. */
export const CACHE_TAGS = {
  settings: "settings",
  catalog: "catalog",
  faqs: "faqs",
  redirects: "redirects",
} as const;

export type CacheTag = (typeof CACHE_TAGS)[keyof typeof CACHE_TAGS];
