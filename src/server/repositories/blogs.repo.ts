import { cache } from "react";
import { and, desc, eq, ne } from "drizzle-orm";
import { db } from "@/db";
import { blogs, type Blog } from "@/db/schema";

export async function listPublishedBlogs(): Promise<Blog[]> {
  return db
    .select()
    .from(blogs)
    .where(eq(blogs.status, "published"))
    .orderBy(desc(blogs.createdAt), desc(blogs.id));
}

export async function getLatestPublishedBlog(): Promise<Blog | null> {
  const rows = await db
    .select()
    .from(blogs)
    .where(eq(blogs.status, "published"))
    .orderBy(desc(blogs.createdAt), desc(blogs.id))
    .limit(1);
  return rows[0] ?? null;
}

/**
 * Strictly returns published blog posts only. Draft/scheduled posts return null.
 */
export const getPublishedBlogBySlug = cache(async (slug: string): Promise<Blog | null> => {
  const rows = await db
    .select()
    .from(blogs)
    .where(and(eq(blogs.slug, slug), eq(blogs.status, "published")))
    .limit(1);
  return rows[0] ?? null;
});

export async function listAdminBlogs(): Promise<Blog[]> {
  return db
    .select()
    .from(blogs)
    .orderBy(desc(blogs.updatedAt), desc(blogs.id));
}

export async function getBlogById(id: number): Promise<Blog | null> {
  const rows = await db.select().from(blogs).where(eq(blogs.id, id)).limit(1);
  return rows[0] ?? null;
}

export async function getBlogBySlugAnyStatus(
  slug: string,
  excludeId?: number,
): Promise<Blog | null> {
  const condition = excludeId
    ? and(eq(blogs.slug, slug), ne(blogs.id, excludeId))
    : eq(blogs.slug, slug);
  const rows = await db.select().from(blogs).where(condition).limit(1);
  return rows[0] ?? null;
}

export async function listAllPublishedBlogsForSitemap(): Promise<
  Array<{ slug: string; thumbnail: string | null; updatedAt: Date; createdAt: Date }>
> {
  return db
    .select({
      slug: blogs.slug,
      thumbnail: blogs.thumbnail,
      updatedAt: blogs.updatedAt,
      createdAt: blogs.createdAt,
    })
    .from(blogs)
    .where(eq(blogs.status, "published"));
}
