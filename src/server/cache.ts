import { revalidatePath, revalidateTag } from "next/cache";

export const CACHE_TAGS = {
  products: "products",
  categories: "categories",
  blogs: "blogs",
  testimonials: "testimonials",
  settings: "settings",
} as const;

export type CacheTag = (typeof CACHE_TAGS)[keyof typeof CACHE_TAGS];

const DEFAULT_REVALIDATE_PATHS = ["/", "/products", "/blog", "/about", "/sitemap.xml"];

/**
 * Invalidate Next.js cached storefront tags (Next 16 2-argument revalidateTag)
 * and storefront paths immediately after CMS mutations.
 */
export function revalidateStorefront(
  tags: readonly (CacheTag | string)[],
  paths: readonly string[] = [],
): void {
  const uniqueTags = new Set(tags);
  for (const tag of uniqueTags) {
    revalidateTag(tag, { expire: 0 });
  }

  const uniquePaths = new Set([...DEFAULT_REVALIDATE_PATHS, ...paths]);
  for (const path of uniquePaths) {
    revalidatePath(path);
  }
}
