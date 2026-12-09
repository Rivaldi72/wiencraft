import { z } from "zod";
import { imageUrlSchema, slugSchema } from "./common.schema";

const optionalText = (maxLen: number) =>
  z
    .string()
    .trim()
    .max(maxLen, `Maksimal ${maxLen} karakter.`)
    .optional()
    .nullable()
    .transform((v) => (v && v.length > 0 ? v : null));

const optionalSlug = z
  .string()
  .trim()
  .optional()
  .nullable()
  .transform((v) => (v && v.length > 0 ? v : undefined))
  .pipe(slugSchema.optional());

const optionalImage = z
  .string()
  .trim()
  .optional()
  .nullable()
  .transform((v) => (v && v.length > 0 ? v : null))
  .refine((v) => v === null || imageUrlSchema.safeParse(v).success, {
    message: "URL thumbnail blog tidak valid.",
  });

export const blogStatusSchema = z.enum(["draft", "published", "scheduled"]);

export const createBlogSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Judul artikel wajib diisi.")
    .max(160, "Judul artikel maksimal 160 karakter."),
  slug: optionalSlug,
  excerpt: optionalText(500),
  content: z
    .string()
    .trim()
    .min(1, "Konten artikel wajib diisi."),
  thumbnail: optionalImage,
  category: optionalText(80),
  tags: z
    .array(z.string().trim().min(1).max(40))
    .max(15, "Maksimal 15 tag.")
    .optional()
    .default([]),
  status: blogStatusSchema.optional().default("draft"),
  seoTitle: optionalText(120),
  seoDesc: optionalText(300),
});

export const updateBlogSchema = createBlogSchema.extend({
  id: z.coerce.number().int().positive("ID artikel tidak valid."),
});

export type CreateBlogInput = z.infer<typeof createBlogSchema>;
export type UpdateBlogInput = z.infer<typeof updateBlogSchema>;
