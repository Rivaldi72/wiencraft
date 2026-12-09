import { cache } from "react";
import { and, asc, desc, eq, ilike, ne, or, sql, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { blogs, categories, products, type Category, type Product } from "@/db/schema";

export type ProductSort = "featured" | "newest" | "price-asc" | "price-desc";

export interface ProductWithCategory extends Product {
  categoryName: string | null;
  categorySlug: string | null;
}

export interface ListPublishedProductsParams {
  categorySlug?: string;
  query?: string;
  sort?: ProductSort;
  page?: number;
  pageSize?: number;
}

export interface ListPublishedProductsResult {
  items: ProductWithCategory[];
  total: number;
  page: number;
  totalPages: number;
  activeCategory: Category | null;
  categoryNotFound: boolean;
}

function escapeIlikePattern(input: string): string {
  return input.replace(/[%_\\]/g, "\\$&");
}

function mapProductRow(row: {
  product: Product;
  categoryName: string | null;
  categorySlug: string | null;
}): ProductWithCategory {
  return {
    ...row.product,
    categoryName: row.categoryName,
    categorySlug: row.categorySlug,
  };
}

export async function listPublishedProducts(
  params: ListPublishedProductsParams = {},
): Promise<ListPublishedProductsResult> {
  const pageSize = Math.min(Math.max(params.pageSize ?? 12, 1), 48);
  const requestedPage = Math.max(params.page ?? 1, 1);

  let activeCategory: Category | null = null;
  const categorySlug = params.categorySlug?.trim();
  if (categorySlug) {
    const catRows = await db
      .select()
      .from(categories)
      .where(and(eq(categories.slug, categorySlug), eq(categories.isActive, true)))
      .limit(1);
    activeCategory = catRows[0] ?? null;

    if (!activeCategory) {
      return {
        items: [],
        total: 0,
        page: 1,
        totalPages: 0,
        activeCategory: null,
        categoryNotFound: true,
      };
    }
  }

  const conditions: SQL[] = [eq(products.status, "published")];
  if (activeCategory) {
    conditions.push(eq(products.categoryId, activeCategory.id));
  }

  const search = params.query?.trim();
  if (search) {
    const pattern = `%${escapeIlikePattern(search)}%`;
    const searchCondition = or(
      ilike(products.name, pattern),
      ilike(products.description, pattern),
      ilike(products.material, pattern),
    );
    if (searchCondition) {
      conditions.push(searchCondition);
    }
  }

  const whereClause = and(...conditions);

  const countRows = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(products)
    .where(whereClause);
  const total = Number(countRows[0]?.count ?? 0);
  const totalPages = total > 0 ? Math.ceil(total / pageSize) : 0;
  const page = totalPages > 0 ? Math.min(requestedPage, totalPages) : 1;
  const offset = (page - 1) * pageSize;

  let orderByClauses;
  switch (params.sort) {
    case "newest":
      orderByClauses = [desc(products.createdAt), desc(products.id)];
      break;
    case "price-asc":
      orderByClauses = [sql`${products.price} ASC NULLS LAST`, asc(products.id)];
      break;
    case "price-desc":
      orderByClauses = [sql`${products.price} DESC NULLS LAST`, asc(products.id)];
      break;
    case "featured":
    default:
      orderByClauses = [
        desc(products.featured),
        asc(products.sortOrder),
        desc(products.createdAt),
      ];
      break;
  }

  const rows = await db
    .select({
      product: products,
      categoryName: categories.name,
      categorySlug: categories.slug,
    })
    .from(products)
    .leftJoin(categories, eq(products.categoryId, categories.id))
    .where(whereClause)
    .orderBy(...orderByClauses)
    .limit(pageSize)
    .offset(offset);

  return {
    items: rows.map(mapProductRow),
    total,
    page,
    totalPages,
    activeCategory,
    categoryNotFound: false,
  };
}

export async function listFeaturedProducts(limit = 4): Promise<ProductWithCategory[]> {
  const rows = await db
    .select({
      product: products,
      categoryName: categories.name,
      categorySlug: categories.slug,
    })
    .from(products)
    .leftJoin(categories, eq(products.categoryId, categories.id))
    .where(eq(products.status, "published"))
    .orderBy(desc(products.featured), asc(products.sortOrder), desc(products.createdAt))
    .limit(limit);

  return rows.map(mapProductRow);
}

export const getPublishedProductBySlug = cache(
  async (slug: string): Promise<ProductWithCategory | null> => {
    const rows = await db
      .select({
        product: products,
        categoryName: categories.name,
        categorySlug: categories.slug,
      })
      .from(products)
      .leftJoin(categories, eq(products.categoryId, categories.id))
      .where(and(eq(products.slug, slug), eq(products.status, "published")))
      .limit(1);

    return rows[0] ? mapProductRow(rows[0]) : null;
  },
);

export async function listRelatedProducts(
  productId: number,
  categoryId: number | null,
  limit = 3,
): Promise<ProductWithCategory[]> {
  const conditions: SQL[] = [
    eq(products.status, "published"),
    ne(products.id, productId),
  ];
  if (categoryId !== null) {
    conditions.push(eq(products.categoryId, categoryId));
  }

  const rows = await db
    .select({
      product: products,
      categoryName: categories.name,
      categorySlug: categories.slug,
    })
    .from(products)
    .leftJoin(categories, eq(products.categoryId, categories.id))
    .where(and(...conditions))
    .orderBy(desc(products.featured), asc(products.sortOrder), desc(products.createdAt))
    .limit(limit);

  return rows.map(mapProductRow);
}

export async function listAdminProducts(
  filters: {
    categoryId?: number;
    status?: "draft" | "published" | "archived";
    query?: string;
  } = {},
): Promise<ProductWithCategory[]> {
  const conditions: SQL[] = [];
  if (filters.categoryId) {
    conditions.push(eq(products.categoryId, filters.categoryId));
  }
  if (filters.status) {
    conditions.push(eq(products.status, filters.status));
  }
  if (filters.query?.trim()) {
    const pattern = `%${escapeIlikePattern(filters.query.trim())}%`;
    const searchCond = or(
      ilike(products.name, pattern),
      ilike(products.slug, pattern),
      ilike(products.material, pattern),
    );
    if (searchCond) conditions.push(searchCond);
  }

  const rows = await db
    .select({
      product: products,
      categoryName: categories.name,
      categorySlug: categories.slug,
    })
    .from(products)
    .leftJoin(categories, eq(products.categoryId, categories.id))
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(asc(products.sortOrder), desc(products.updatedAt), desc(products.id));

  return rows.map(mapProductRow);
}

export async function getProductById(id: number): Promise<Product | null> {
  const rows = await db.select().from(products).where(eq(products.id, id)).limit(1);
  return rows[0] ?? null;
}

export async function getProductBySlugAnyStatus(
  slug: string,
  excludeId?: number,
): Promise<Product | null> {
  const condition = excludeId
    ? and(eq(products.slug, slug), ne(products.id, excludeId))
    : eq(products.slug, slug);
  const rows = await db.select().from(products).where(condition).limit(1);
  return rows[0] ?? null;
}

export async function listAllPublishedProductsForSitemap(): Promise<
  Array<{ slug: string; images: string[]; updatedAt: Date; createdAt: Date }>
> {
  return db
    .select({
      slug: products.slug,
      images: products.images,
      updatedAt: products.updatedAt,
      createdAt: products.createdAt,
    })
    .from(products)
    .where(eq(products.status, "published"));
}

export interface DashboardStats {
  totalProducts: number;
  publishedProducts: number;
  draftProducts: number;
  featuredProducts: number;
  totalCategories: number;
  activeCategories: number;
  totalBlogs: number;
  publishedBlogs: number;
  draftBlogs: number;
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const [productAgg, categoryAgg, blogAgg] = await Promise.all([
    db
      .select({
        total: sql<number>`count(*)::int`,
        published: sql<number>`count(*) filter (where ${products.status} = 'published')::int`,
        draft: sql<number>`count(*) filter (where ${products.status} = 'draft')::int`,
        featured: sql<number>`count(*) filter (where ${products.featured} = true)::int`,
      })
      .from(products),
    db
      .select({
        total: sql<number>`count(*)::int`,
        active: sql<number>`count(*) filter (where ${categories.isActive} = true)::int`,
      })
      .from(categories),
    db
      .select({
        total: sql<number>`count(*)::int`,
        published: sql<number>`count(*) filter (where ${blogs.status} = 'published')::int`,
        draft: sql<number>`count(*) filter (where ${blogs.status} = 'draft')::int`,
      })
      .from(blogs),
  ]);

  return {
    totalProducts: Number(productAgg[0]?.total ?? 0),
    publishedProducts: Number(productAgg[0]?.published ?? 0),
    draftProducts: Number(productAgg[0]?.draft ?? 0),
    featuredProducts: Number(productAgg[0]?.featured ?? 0),
    totalCategories: Number(categoryAgg[0]?.total ?? 0),
    activeCategories: Number(categoryAgg[0]?.active ?? 0),
    totalBlogs: Number(blogAgg[0]?.total ?? 0),
    publishedBlogs: Number(blogAgg[0]?.published ?? 0),
    draftBlogs: Number(blogAgg[0]?.draft ?? 0),
  };
}

export async function listRecentAdminProducts(limit = 5): Promise<ProductWithCategory[]> {
  const rows = await db
    .select({
      product: products,
      categoryName: categories.name,
      categorySlug: categories.slug,
    })
    .from(products)
    .leftJoin(categories, eq(products.categoryId, categories.id))
    .orderBy(desc(products.updatedAt), desc(products.id))
    .limit(limit);

  return rows.map(mapProductRow);
}
