import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/constants";
import { listAllPublishedBlogsForSitemap } from "@/server/repositories/blogs.repo";
import { listAllPublishedProductsForSitemap } from "@/server/repositories/products.repo";

export const dynamic = "force-dynamic";

const baseUrl = SITE_URL.replace(/\/$/, "");

function toAbsoluteUrl(path: string) {
  if (/^https?:\/\//i.test(path)) {
    return path;
  }
  return path.startsWith("/") ? `${baseUrl}${path}` : `${baseUrl}/${path}`;
}

function toXmlSafeUrl(path: string) {
  return toAbsoluteUrl(path).replace(/&/g, "&amp;");
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${baseUrl}/`, lastModified: new Date(), changeFrequency: "weekly", priority: 1 },
    { url: `${baseUrl}/about`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.8 },
    { url: `${baseUrl}/products`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.9 },
    { url: `${baseUrl}/blog`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.8 },
    { url: `${baseUrl}/contact`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.7 },
  ];

  let productRows: Awaited<ReturnType<typeof listAllPublishedProductsForSitemap>> = [];
  let blogRows: Awaited<ReturnType<typeof listAllPublishedBlogsForSitemap>> = [];

  try {
    [productRows, blogRows] = await Promise.all([
      listAllPublishedProductsForSitemap(),
      listAllPublishedBlogsForSitemap(),
    ]);
  } catch {
    // Build-time fallback when DB is unreachable
  }

  const productRoutes: MetadataRoute.Sitemap = productRows.map((product) => ({
    url: `${baseUrl}/products/${product.slug}`,
    lastModified: new Date(product.updatedAt || product.createdAt || Date.now()),
    changeFrequency: "weekly" as const,
    priority: 0.8,
    images: product.images?.filter(Boolean).map(toXmlSafeUrl),
  }));

  const blogRoutes: MetadataRoute.Sitemap = blogRows.map((post) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    lastModified: new Date(post.updatedAt || post.createdAt || Date.now()),
    changeFrequency: "monthly" as const,
    priority: 0.7,
    images: post.thumbnail ? [toXmlSafeUrl(post.thumbnail)] : undefined,
  }));

  return [...staticRoutes, ...productRoutes, ...blogRoutes];
}
