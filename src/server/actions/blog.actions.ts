"use server";

import type { Blog } from "@/db/schema";
import { ForbiddenError, requireAdmin, UnauthorizedError } from "@/server/auth/session";
import { createBlogSchema, updateBlogSchema } from "@/server/schemas/blog.schema";
import { zodFieldErrors, type ActionResult } from "@/server/schemas/common.schema";
import { createBlog, deleteBlog, updateBlog } from "@/server/services/blogs.service";

function handleAuthError(err: unknown): ActionResult<never> {
  if (err instanceof UnauthorizedError) {
    return { ok: false, code: "UNAUTHORIZED", error: err.message };
  }
  if (err instanceof ForbiddenError) {
    return { ok: false, code: "FORBIDDEN", error: err.message };
  }
  return { ok: false, error: "Terjadi kesalahan server." };
}

export async function createBlogAction(input: unknown): Promise<ActionResult<Blog>> {
  try {
    await requireAdmin();
    const parsed = createBlogSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message || "Data artikel tidak valid.",
        fieldErrors: zodFieldErrors(parsed.error),
      };
    }
    return createBlog(parsed.data);
  } catch (err) {
    return handleAuthError(err);
  }
}

export async function updateBlogAction(input: unknown): Promise<ActionResult<Blog>> {
  try {
    await requireAdmin();
    const parsed = updateBlogSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message || "Data artikel tidak valid.",
        fieldErrors: zodFieldErrors(parsed.error),
      };
    }
    return updateBlog(parsed.data);
  } catch (err) {
    return handleAuthError(err);
  }
}

export async function deleteBlogAction(id: number): Promise<ActionResult<null>> {
  try {
    await requireAdmin();
    if (!Number.isInteger(id) || id <= 0) {
      return { ok: false, error: "ID artikel tidak valid." };
    }
    return deleteBlog(id);
  } catch (err) {
    return handleAuthError(err);
  }
}
