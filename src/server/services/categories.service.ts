import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { categories, products, type Category } from "@/db/schema";
import { slugify } from "@/lib/format";
import { CACHE_TAGS, revalidateStorefront } from "@/server/cache";
import { cleanupOrphanMediaUrls } from "@/server/media/storage";
import {
  getCategoryById,
  getCategoryBySlug,
  getCategoryProductCount,
  getCategorySampleProducts,
} from "@/server/repositories/categories.repo";
import type {
  CreateCategoryInput,
  UpdateCategoryInput,
} from "@/server/schemas/category.schema";
import type { ActionResult } from "@/server/schemas/common.schema";

export async function createCategory(
  input: CreateCategoryInput,
  adminId: number,
): Promise<ActionResult<Category>> {
  const resolvedSlug = (input.slug || slugify(input.name)).trim();
  if (!resolvedSlug) {
    return {
      ok: false,
      error: "Slug kategori tidak valid. Gunakan huruf atau angka pada nama kategori.",
      fieldErrors: { slug: ["Slug tidak dapat dibuat dari nama ini."] },
    };
  }

  const duplicate = await getCategoryBySlug(resolvedSlug);
  if (duplicate) {
    return {
      ok: false,
      error: `Slug "${resolvedSlug}" sudah digunakan oleh kategori lain.`,
      fieldErrors: { slug: [`Slug "${resolvedSlug}" sudah dipakai.`] },
    };
  }

  const [created] = await db
    .insert(categories)
    .values({
      name: input.name,
      slug: resolvedSlug,
      description: input.description ?? null,
      image: input.image ?? null,
      badgeLabel: input.badgeLabel ?? null,
      sortOrder: input.sortOrder ?? 0,
      isActive: input.isActive ?? true,
      seoTitle: input.seoTitle ?? null,
      seoDesc: input.seoDesc ?? null,
      updatedBy: adminId,
    })
    .returning();

  revalidateStorefront([CACHE_TAGS.categories, CACHE_TAGS.products]);

  return {
    ok: true,
    data: created,
    message: "Kategori berhasil ditambahkan.",
  };
}

export async function updateCategory(
  input: UpdateCategoryInput,
  adminId: number,
): Promise<ActionResult<Category>> {
  const existing = await getCategoryById(input.id);
  if (!existing) {
    return { ok: false, error: "Kategori tidak ditemukan." };
  }

  const resolvedSlug = (input.slug || slugify(input.name)).trim();
  if (!resolvedSlug) {
    return {
      ok: false,
      error: "Slug kategori tidak valid.",
      fieldErrors: { slug: ["Slug tidak dapat dibuat dari nama ini."] },
    };
  }

  const duplicate = await getCategoryBySlug(resolvedSlug, input.id);
  if (duplicate) {
    return {
      ok: false,
      error: `Slug "${resolvedSlug}" sudah digunakan oleh kategori lain.`,
      fieldErrors: { slug: [`Slug "${resolvedSlug}" sudah dipakai.`] },
    };
  }

  const [updated] = await db
    .update(categories)
    .set({
      name: input.name,
      slug: resolvedSlug,
      description: input.description ?? null,
      image: input.image ?? null,
      badgeLabel: input.badgeLabel ?? null,
      sortOrder: input.sortOrder ?? existing.sortOrder,
      isActive: input.isActive ?? existing.isActive,
      seoTitle: input.seoTitle ?? null,
      seoDesc: input.seoDesc ?? null,
      updatedAt: new Date(),
      updatedBy: adminId,
    })
    .where(eq(categories.id, input.id))
    .returning();

  if (existing.image && existing.image !== updated.image) {
    await cleanupOrphanMediaUrls([existing.image]);
  }

  revalidateStorefront([CACHE_TAGS.categories, CACHE_TAGS.products]);

  return {
    ok: true,
    data: updated,
    message: "Kategori berhasil diperbarui.",
  };
}

export async function toggleCategoryActive(
  id: number,
  adminId: number,
  nextActive?: boolean,
): Promise<ActionResult<Category>> {
  const existing = await getCategoryById(id);
  if (!existing) {
    return { ok: false, error: "Kategori tidak ditemukan." };
  }

  const targetActive = typeof nextActive === "boolean" ? nextActive : !existing.isActive;

  const [updated] = await db
    .update(categories)
    .set({
      isActive: targetActive,
      updatedAt: new Date(),
      updatedBy: adminId,
    })
    .where(eq(categories.id, id))
    .returning();

  revalidateStorefront([CACHE_TAGS.categories, CACHE_TAGS.products]);

  return {
    ok: true,
    data: updated,
    message: updated.isActive ? "Kategori diaktifkan." : "Kategori disembunyikan.",
  };
}

export async function reorderCategory(
  id: number,
  direction: "up" | "down",
  adminId: number,
): Promise<ActionResult<null>> {
  const result = await db.transaction(async (tx) => {
    const ordered = await tx
      .select()
      .from(categories)
      .orderBy(asc(categories.sortOrder), asc(categories.id));

    const currentIndex = ordered.findIndex((c) => c.id === id);
    if (currentIndex === -1) {
      return { ok: false as const, error: "Kategori tidak ditemukan." };
    }

    const swapIndex = direction === "up" ? currentIndex - 1 : currentIndex + 1;
    if (swapIndex < 0 || swapIndex >= ordered.length) {
      return { ok: true as const, data: null };
    }

    const reordered = [...ordered];
    const [moved] = reordered.splice(currentIndex, 1);
    reordered.splice(swapIndex, 0, moved);

    const now = new Date();
    for (let index = 0; index < reordered.length; index++) {
      const cat = reordered[index];
      const nextSortOrder = (index + 1) * 10;
      if (cat.sortOrder !== nextSortOrder) {
        await tx
          .update(categories)
          .set({ sortOrder: nextSortOrder, updatedAt: now, updatedBy: adminId })
          .where(eq(categories.id, cat.id));
      }
    }

    return { ok: true as const, data: null };
  });

  if (!result.ok) {
    return result;
  }

  revalidateStorefront([CACHE_TAGS.categories]);
  return { ok: true, data: null, message: "Urutan kategori diperbarui." };
}

export async function deleteCategory(
  id: number,
  reassignToCategoryId?: number | null,
): Promise<ActionResult<null>> {
  const existing = await getCategoryById(id);
  if (!existing) {
    return { ok: false, error: "Kategori tidak ditemukan." };
  }

  const productCount = await getCategoryProductCount(id);
  if (productCount > 0) {
    if (!reassignToCategoryId) {
      const sampleProducts = await getCategorySampleProducts(id, 5);
      return {
        ok: false,
        code: "CATEGORY_IN_USE",
        error: `Kategori "${existing.name}" masih digunakan oleh ${productCount} produk.`,
        meta: { productCount, sampleProducts },
      };
    }

    if (reassignToCategoryId === id) {
      return {
        ok: false,
        error: "Kategori tujuan pemindahan tidak boleh sama dengan kategori yang dihapus.",
      };
    }

    const targetCategory = await getCategoryById(reassignToCategoryId);
    if (!targetCategory) {
      return {
        ok: false,
        error: "Kategori tujuan pemindahan produk tidak ditemukan.",
      };
    }
  }

  await db.transaction(async (tx) => {
    if (productCount > 0 && reassignToCategoryId) {
      await tx
        .update(products)
        .set({ categoryId: reassignToCategoryId, updatedAt: new Date() })
        .where(eq(products.categoryId, id));
    }
    await tx.delete(categories).where(eq(categories.id, id));
  });

  if (existing.image) {
    await cleanupOrphanMediaUrls([existing.image]);
  }

  revalidateStorefront([CACHE_TAGS.categories, CACHE_TAGS.products]);

  return {
    ok: true,
    data: null,
    message:
      productCount > 0
        ? `Kategori dihapus dan ${productCount} produk dipindahkan.`
        : "Kategori berhasil dihapus.",
  };
}
