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

export const productStatusSchema = z.enum(["draft", "published", "archived"]);

export const createProductSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Nama produk wajib diisi.")
    .max(120, "Nama produk maksimal 120 karakter."),
  slug: optionalSlug,
  description: optionalText(5000),
  material: optionalText(160),
  price: z
    .union([z.number(), z.string(), z.null(), z.undefined()])
    .transform((v) => {
      if (v === null || v === undefined || v === "") return null;
      const num = typeof v === "string" ? Number(v) : v;
      return num;
    })
    .refine((v) => v === null || (Number.isInteger(v) && v >= 0 && v <= 1_000_000_000), {
      message: "Harga harus berupa angka bulat positif (Rp).",
    }),
  categoryId: z
    .union([z.number(), z.string(), z.null(), z.undefined()])
    .transform((v) => {
      if (v === null || v === undefined || v === "") return null;
      const num = typeof v === "string" ? Number(v) : v;
      return num;
    })
    .refine((v) => v === null || (Number.isInteger(v) && v > 0), {
      message: "Kategori tidak valid.",
    }),
  images: z
    .array(imageUrlSchema)
    .max(10, "Maksimal 10 foto produk.")
    .optional()
    .default([]),
  status: productStatusSchema.optional().default("draft"),
  featured: z.boolean().optional().default(false),
  sortOrder: z.coerce.number().int().min(0).max(9999).optional().default(0),
  seoTitle: optionalText(120),
  seoDesc: optionalText(300),
});

export const updateProductSchema = createProductSchema.extend({
  id: z.coerce.number().int().positive("ID produk tidak valid."),
});

export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
