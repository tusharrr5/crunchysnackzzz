import "server-only";
import { updateTag } from "next/cache";
import { CACHE_TAGS, type CacheTag } from "@/lib/data/tags";

/**
 * Expire the public site's cached data so the change is visible immediately.
 * Pages, the sitemap and OG images are tagged with the data they use, so this
 * regenerates exactly the affected output on the next request.
 */
export function refreshPublic(...tags: CacheTag[]) {
  for (const tag of new Set(tags)) updateTag(tag);
}

export { CACHE_TAGS };
