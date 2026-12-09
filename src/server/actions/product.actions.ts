"use server";

import type { Product } from "@/db/schema";
import { ForbiddenError, requireAdmin, UnauthorizedError } from "@/server/auth/session";
import { zodFieldErrors, type ActionResult } from "@/server/schemas/common.schema";
import {
  createProductSchema,
  productStatusSchema,
  updateProductSchema,
} from "@/server/schemas/product.schema";
import {
  createProduct,
  deleteProduct,
  toggleProductFeatured,
  toggleProductStatus,
  updateProduct,
} from "@/server/services/products.service";

function handleAuthError(err: unknown): ActionResult<never> {
  if (err instanceof UnauthorizedError) {
    return { ok: false, code: "UNAUTHORIZED", error: err.message };
  }
  if (err instanceof ForbiddenError) {
    return { ok: false, code: "FORBIDDEN", error: err.message };
  }
  return { ok: false, error: "Terjadi kesalahan server." };
}

export async function createProductAction(input: unknown): Promise<ActionResult<Product>> {
  try {
    const session = await requireAdmin();
    const parsed = createProductSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message || "Data produk tidak valid.",
        fieldErrors: zodFieldErrors(parsed.error),
      };
    }
    return createProduct(parsed.data, Number(session.sub));
  } catch (err) {
    return handleAuthError(err);
  }
}

export async function updateProductAction(input: unknown): Promise<ActionResult<Product>> {
  try {
    const session = await requireAdmin();
    const parsed = updateProductSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message || "Data produk tidak valid.",
        fieldErrors: zodFieldErrors(parsed.error),
      };
    }
    return updateProduct(parsed.data, Number(session.sub));
  } catch (err) {
    return handleAuthError(err);
  }
}

export async function toggleProductStatusAction(
  id: number,
  status: "draft" | "published" | "archived",
): Promise<ActionResult<Product>> {
  try {
    const session = await requireAdmin();
    if (!Number.isInteger(id) || id <= 0) {
      return { ok: false, error: "ID produk tidak valid." };
    }
    const statusParsed = productStatusSchema.safeParse(status);
    if (!statusParsed.success) {
      return { ok: false, error: "Status produk tidak valid." };
    }
    return toggleProductStatus(id, statusParsed.data, Number(session.sub));
  } catch (err) {
    return handleAuthError(err);
  }
}

export async function toggleProductFeaturedAction(id: number): Promise<ActionResult<Product>> {
  try {
    const session = await requireAdmin();
    if (!Number.isInteger(id) || id <= 0) {
      return { ok: false, error: "ID produk tidak valid." };
    }
    return toggleProductFeatured(id, Number(session.sub));
  } catch (err) {
    return handleAuthError(err);
  }
}

export async function deleteProductAction(id: number): Promise<ActionResult<null>> {
  try {
    await requireAdmin();
    if (!Number.isInteger(id) || id <= 0) {
      return { ok: false, error: "ID produk tidak valid." };
    }
    return deleteProduct(id);
  } catch (err) {
    return handleAuthError(err);
  }
}
