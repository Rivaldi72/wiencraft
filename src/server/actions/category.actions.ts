"use server";

import type { Category } from "@/db/schema";
import { ForbiddenError, requireAdmin, UnauthorizedError } from "@/server/auth/session";
import {
  createCategorySchema,
  deleteCategorySchema,
  updateCategorySchema,
} from "@/server/schemas/category.schema";
import { zodFieldErrors, type ActionResult } from "@/server/schemas/common.schema";
import {
  createCategory,
  deleteCategory,
  reorderCategory,
  toggleCategoryActive,
  updateCategory,
} from "@/server/services/categories.service";

function handleAuthError(err: unknown): ActionResult<never> {
  if (err instanceof UnauthorizedError) {
    return { ok: false, code: "UNAUTHORIZED", error: err.message };
  }
  if (err instanceof ForbiddenError) {
    return { ok: false, code: "FORBIDDEN", error: err.message };
  }
  return { ok: false, error: "Terjadi kesalahan server." };
}

export async function createCategoryAction(input: unknown): Promise<ActionResult<Category>> {
  try {
    const session = await requireAdmin();
    const parsed = createCategorySchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message || "Data kategori tidak valid.",
        fieldErrors: zodFieldErrors(parsed.error),
      };
    }
    return createCategory(parsed.data, Number(session.sub));
  } catch (err) {
    return handleAuthError(err);
  }
}

export async function updateCategoryAction(input: unknown): Promise<ActionResult<Category>> {
  try {
    const session = await requireAdmin();
    const parsed = updateCategorySchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message || "Data kategori tidak valid.",
        fieldErrors: zodFieldErrors(parsed.error),
      };
    }
    return updateCategory(parsed.data, Number(session.sub));
  } catch (err) {
    return handleAuthError(err);
  }
}

export async function toggleCategoryActiveAction(
  id: number,
  nextActive?: boolean,
): Promise<ActionResult<Category>> {
  try {
    const session = await requireAdmin();
    if (!Number.isInteger(id) || id <= 0) {
      return { ok: false, error: "ID kategori tidak valid." };
    }
    return toggleCategoryActive(id, Number(session.sub), nextActive);
  } catch (err) {
    return handleAuthError(err);
  }
}

export async function reorderCategoryAction(
  id: number,
  direction: "up" | "down",
): Promise<ActionResult<null>> {
  try {
    const session = await requireAdmin();
    if (!Number.isInteger(id) || id <= 0) {
      return { ok: false, error: "ID kategori tidak valid." };
    }
    if (direction !== "up" && direction !== "down") {
      return { ok: false, error: "Arah pengurutan tidak valid." };
    }
    return reorderCategory(id, direction, Number(session.sub));
  } catch (err) {
    return handleAuthError(err);
  }
}

export async function deleteCategoryAction(input: unknown): Promise<ActionResult<null>> {
  try {
    await requireAdmin();
    const parsed = deleteCategorySchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message || "Permintaan hapus kategori tidak valid.",
        fieldErrors: zodFieldErrors(parsed.error),
      };
    }
    return deleteCategory(parsed.data.id, parsed.data.reassignToCategoryId);
  } catch (err) {
    return handleAuthError(err);
  }
}
