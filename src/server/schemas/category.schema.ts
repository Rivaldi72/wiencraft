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
    message: "URL gambar kategori tidak valid.",
  });

export const createCategorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Nama kategori wajib diisi.")
    .max(80, "Nama kategori maksimal 80 karakter."),
  slug: optionalSlug,
  description: optionalText(500),
  image: optionalImage,
  badgeLabel: optionalText(40),
  sortOrder: z.coerce.number().int().min(0).max(9999).optional().default(0),
  isActive: z.boolean().optional().default(true),
  seoTitle: optionalText(120),
  seoDesc: optionalText(300),
});

export const updateCategorySchema = createCategorySchema.extend({
  id: z.coerce.number().int().positive("ID kategori tidak valid."),
});

export const deleteCategorySchema = z.object({
  id: z.coerce.number().int().positive("ID kategori tidak valid."),
  reassignToCategoryId: z.coerce
    .number()
    .int()
    .positive("Kategori tujuan pemindahan tidak valid.")
    .optional()
    .nullable(),
});

export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;
export type DeleteCategoryInput = z.infer<typeof deleteCategorySchema>;
