import { eq } from "drizzle-orm";
import { db } from "@/db";
import { products, type Product } from "@/db/schema";
import { slugify } from "@/lib/format";
import { CACHE_TAGS, revalidateStorefront } from "@/server/cache";
import { cleanupOrphanMediaUrls } from "@/server/media/storage";
import { getCategoryById } from "@/server/repositories/categories.repo";
import {
  getProductById,
  getProductBySlugAnyStatus,
} from "@/server/repositories/products.repo";
import type { ActionResult } from "@/server/schemas/common.schema";
import type { CreateProductInput, UpdateProductInput } from "@/server/schemas/product.schema";

export async function createProduct(
  input: CreateProductInput,
  adminId: number,
): Promise<ActionResult<Product>> {
  const resolvedSlug = (input.slug || slugify(input.name)).trim();
  if (!resolvedSlug) {
    return {
      ok: false,
      error: "Slug produk tidak valid. Gunakan huruf atau angka pada nama produk.",
      fieldErrors: { slug: ["Slug tidak dapat dibuat dari nama ini."] },
    };
  }

  const duplicate = await getProductBySlugAnyStatus(resolvedSlug);
  if (duplicate) {
    return {
      ok: false,
      error: `Slug "${resolvedSlug}" sudah digunakan oleh produk lain.`,
      fieldErrors: { slug: [`Slug "${resolvedSlug}" sudah dipakai.`] },
    };
  }

  if (input.categoryId !== null && input.categoryId !== undefined) {
    const category = await getCategoryById(input.categoryId);
    if (!category) {
      return {
        ok: false,
        error: "Kategori yang dipilih tidak ditemukan.",
        fieldErrors: { categoryId: ["Kategori tidak valid."] },
      };
    }
  }

  const [created] = await db
    .insert(products)
    .values({
      name: input.name,
      slug: resolvedSlug,
      description: input.description ?? null,
      material: input.material ?? null,
      price: input.price ?? null,
      categoryId: input.categoryId ?? null,
      images: input.images ?? [],
      status: input.status ?? "draft",
      featured: input.featured ?? false,
      sortOrder: input.sortOrder ?? 0,
      seoTitle: input.seoTitle ?? null,
      seoDesc: input.seoDesc ?? null,
      createdBy: adminId,
      updatedBy: adminId,
    })
    .returning();

  revalidateStorefront(
    [CACHE_TAGS.products, CACHE_TAGS.categories],
    [`/products/${created.slug}`],
  );

  return {
    ok: true,
    data: created,
    message: "Produk berhasil ditambahkan.",
  };
}

export async function updateProduct(
  input: UpdateProductInput,
  adminId: number,
): Promise<ActionResult<Product>> {
  const existing = await getProductById(input.id);
  if (!existing) {
    return { ok: false, error: "Produk tidak ditemukan." };
  }

  const resolvedSlug = (input.slug || slugify(input.name)).trim();
  if (!resolvedSlug) {
    return {
      ok: false,
      error: "Slug produk tidak valid.",
      fieldErrors: { slug: ["Slug tidak dapat dibuat dari nama ini."] },
    };
  }

  const duplicate = await getProductBySlugAnyStatus(resolvedSlug, input.id);
  if (duplicate) {
    return {
      ok: false,
      error: `Slug "${resolvedSlug}" sudah digunakan oleh produk lain.`,
      fieldErrors: { slug: [`Slug "${resolvedSlug}" sudah dipakai.`] },
    };
  }

  if (input.categoryId !== null && input.categoryId !== undefined) {
    const category = await getCategoryById(input.categoryId);
    if (!category) {
      return {
        ok: false,
        error: "Kategori yang dipilih tidak ditemukan.",
        fieldErrors: { categoryId: ["Kategori tidak valid."] },
      };
    }
  }

  const nextImages = input.images ?? [];

  const [updated] = await db
    .update(products)
    .set({
      name: input.name,
      slug: resolvedSlug,
      description: input.description ?? null,
      material: input.material ?? null,
      price: input.price ?? null,
      categoryId: input.categoryId ?? null,
      images: nextImages,
      status: input.status,
      featured: input.featured,
      sortOrder: input.sortOrder ?? existing.sortOrder,
      seoTitle: input.seoTitle ?? null,
      seoDesc: input.seoDesc ?? null,
      updatedAt: new Date(),
      updatedBy: adminId,
    })
    .where(eq(products.id, input.id))
    .returning();

  const removedImages = (existing.images ?? []).filter((url) => !nextImages.includes(url));
  if (removedImages.length > 0) {
    await cleanupOrphanMediaUrls(removedImages);
  }

  revalidateStorefront(
    [CACHE_TAGS.products, CACHE_TAGS.categories],
    [`/products/${existing.slug}`, `/products/${updated.slug}`],
  );

  return {
    ok: true,
    data: updated,
    message: "Produk berhasil diperbarui.",
  };
}

export async function toggleProductStatus(
  id: number,
  nextStatus: "draft" | "published" | "archived",
  adminId: number,
): Promise<ActionResult<Product>> {
  const existing = await getProductById(id);
  if (!existing) {
    return { ok: false, error: "Produk tidak ditemukan." };
  }

  const [updated] = await db
    .update(products)
    .set({
      status: nextStatus,
      updatedAt: new Date(),
      updatedBy: adminId,
    })
    .where(eq(products.id, id))
    .returning();

  revalidateStorefront(
    [CACHE_TAGS.products, CACHE_TAGS.categories],
    [`/products/${updated.slug}`],
  );

  return {
    ok: true,
    data: updated,
    message: `Status produk diubah menjadi ${nextStatus}.`,
  };
}

export async function toggleProductFeatured(
  id: number,
  adminId: number,
): Promise<ActionResult<Product>> {
  const existing = await getProductById(id);
  if (!existing) {
    return { ok: false, error: "Produk tidak ditemukan." };
  }

  const [updated] = await db
    .update(products)
    .set({
      featured: !existing.featured,
      updatedAt: new Date(),
      updatedBy: adminId,
    })
    .where(eq(products.id, id))
    .returning();

  revalidateStorefront(
    [CACHE_TAGS.products],
    [`/products/${updated.slug}`],
  );

  return {
    ok: true,
    data: updated,
    message: updated.featured
      ? "Produk ditandai sebagai unggulan."
      : "Produk dihapus dari unggulan.",
  };
}

export async function deleteProduct(id: number): Promise<ActionResult<null>> {
  const existing = await getProductById(id);
  if (!existing) {
    return { ok: false, error: "Produk tidak ditemukan." };
  }

  await db.delete(products).where(eq(products.id, id));

  if (existing.images && existing.images.length > 0) {
    await cleanupOrphanMediaUrls(existing.images);
  }

  revalidateStorefront(
    [CACHE_TAGS.products, CACHE_TAGS.categories],
    [`/products/${existing.slug}`],
  );

  return {
    ok: true,
    data: null,
    message: "Produk berhasil dihapus.",
  };
}
