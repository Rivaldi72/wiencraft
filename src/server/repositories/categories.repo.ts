import { and, asc, eq, ne, sql } from "drizzle-orm";
import { db } from "@/db";
import { categories, products, type Category } from "@/db/schema";

export interface CategoryWithCount extends Category {
  productCount: number;
}

export async function listCategoriesWithCounts(): Promise<CategoryWithCount[]> {
  const rows = await db
    .select({
      category: categories,
      productCount: sql<number>`count(${products.id})::int`,
    })
    .from(categories)
    .leftJoin(products, eq(products.categoryId, categories.id))
    .groupBy(categories.id)
    .orderBy(asc(categories.sortOrder), asc(categories.id));

  return rows.map((row) => ({
    ...row.category,
    productCount: Number(row.productCount ?? 0),
  }));
}

export async function listActiveCategoriesWithCounts(): Promise<CategoryWithCount[]> {
  const rows = await db
    .select({
      category: categories,
      productCount: sql<number>`count(${products.id})::int`,
    })
    .from(categories)
    .leftJoin(
      products,
      and(eq(products.categoryId, categories.id), eq(products.status, "published")),
    )
    .where(eq(categories.isActive, true))
    .groupBy(categories.id)
    .orderBy(asc(categories.sortOrder), asc(categories.id));

  return rows.map((row) => ({
    ...row.category,
    productCount: Number(row.productCount ?? 0),
  }));
}

export async function getCategoryById(id: number): Promise<Category | null> {
  const rows = await db.select().from(categories).where(eq(categories.id, id)).limit(1);
  return rows[0] ?? null;
}

export async function getCategoryBySlug(
  slug: string,
  excludeId?: number,
): Promise<Category | null> {
  const condition = excludeId
    ? and(eq(categories.slug, slug), ne(categories.id, excludeId))
    : eq(categories.slug, slug);
  const rows = await db.select().from(categories).where(condition).limit(1);
  return rows[0] ?? null;
}

export async function getCategoryProductCount(categoryId: number): Promise<number> {
  const rows = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(products)
    .where(eq(products.categoryId, categoryId));
  return Number(rows[0]?.count ?? 0);
}

export async function getCategorySampleProducts(
  categoryId: number,
  limit = 5,
): Promise<Array<{ id: number; name: string; slug: string }>> {
  return db
    .select({
      id: products.id,
      name: products.name,
      slug: products.slug,
    })
    .from(products)
    .where(eq(products.categoryId, categoryId))
    .orderBy(asc(products.id))
    .limit(limit);
}
