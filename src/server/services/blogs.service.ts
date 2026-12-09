import { eq } from "drizzle-orm";
import { db } from "@/db";
import { blogs, type Blog } from "@/db/schema";
import { slugify } from "@/lib/format";
import { CACHE_TAGS, revalidateStorefront } from "@/server/cache";
import { cleanupOrphanMediaUrls } from "@/server/media/storage";
import { getBlogById, getBlogBySlugAnyStatus } from "@/server/repositories/blogs.repo";
import type { CreateBlogInput, UpdateBlogInput } from "@/server/schemas/blog.schema";
import type { ActionResult } from "@/server/schemas/common.schema";

export async function createBlog(input: CreateBlogInput): Promise<ActionResult<Blog>> {
  const resolvedSlug = (input.slug || slugify(input.title)).trim();
  if (!resolvedSlug) {
    return {
      ok: false,
      error: "Slug artikel tidak valid. Gunakan huruf atau angka pada judul.",
      fieldErrors: { slug: ["Slug tidak dapat dibuat dari judul ini."] },
    };
  }

  const duplicate = await getBlogBySlugAnyStatus(resolvedSlug);
  if (duplicate) {
    return {
      ok: false,
      error: `Slug "${resolvedSlug}" sudah digunakan oleh artikel lain.`,
      fieldErrors: { slug: [`Slug "${resolvedSlug}" sudah dipakai.`] },
    };
  }

  const [created] = await db
    .insert(blogs)
    .values({
      title: input.title,
      slug: resolvedSlug,
      excerpt: input.excerpt ?? null,
      content: input.content,
      thumbnail: input.thumbnail ?? null,
      category: input.category ?? null,
      tags: input.tags ?? [],
      status: input.status ?? "draft",
      seoTitle: input.seoTitle ?? null,
      seoDesc: input.seoDesc ?? null,
    })
    .returning();

  revalidateStorefront([CACHE_TAGS.blogs], [`/blog/${created.slug}`]);

  return {
    ok: true,
    data: created,
    message: "Artikel blog berhasil ditambahkan.",
  };
}

export async function updateBlog(input: UpdateBlogInput): Promise<ActionResult<Blog>> {
  const existing = await getBlogById(input.id);
  if (!existing) {
    return { ok: false, error: "Artikel tidak ditemukan." };
  }

  const resolvedSlug = (input.slug || slugify(input.title)).trim();
  if (!resolvedSlug) {
    return {
      ok: false,
      error: "Slug artikel tidak valid.",
      fieldErrors: { slug: ["Slug tidak dapat dibuat dari judul ini."] },
    };
  }

  const duplicate = await getBlogBySlugAnyStatus(resolvedSlug, input.id);
  if (duplicate) {
    return {
      ok: false,
      error: `Slug "${resolvedSlug}" sudah digunakan oleh artikel lain.`,
      fieldErrors: { slug: [`Slug "${resolvedSlug}" sudah dipakai.`] },
    };
  }

  const [updated] = await db
    .update(blogs)
    .set({
      title: input.title,
      slug: resolvedSlug,
      excerpt: input.excerpt ?? null,
      content: input.content,
      thumbnail: input.thumbnail ?? null,
      category: input.category ?? null,
      tags: input.tags ?? [],
      status: input.status,
      seoTitle: input.seoTitle ?? null,
      seoDesc: input.seoDesc ?? null,
      updatedAt: new Date(),
    })
    .where(eq(blogs.id, input.id))
    .returning();

  if (existing.thumbnail && existing.thumbnail !== updated.thumbnail) {
    await cleanupOrphanMediaUrls([existing.thumbnail]);
  }

  revalidateStorefront(
    [CACHE_TAGS.blogs],
    [`/blog/${existing.slug}`, `/blog/${updated.slug}`],
  );

  return {
    ok: true,
    data: updated,
    message: "Artikel blog berhasil diperbarui.",
  };
}

export async function deleteBlog(id: number): Promise<ActionResult<null>> {
  const existing = await getBlogById(id);
  if (!existing) {
    return { ok: false, error: "Artikel tidak ditemukan." };
  }

  await db.delete(blogs).where(eq(blogs.id, id));

  if (existing.thumbnail) {
    await cleanupOrphanMediaUrls([existing.thumbnail]);
  }

  revalidateStorefront([CACHE_TAGS.blogs], [`/blog/${existing.slug}`]);

  return {
    ok: true,
    data: null,
    message: "Artikel blog berhasil dihapus.",
  };
}
