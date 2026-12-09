"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import {
  clearSessionCookie,
  ForbiddenError,
  requireAdmin,
  UnauthorizedError,
} from "@/server/auth/session";
import { changePasswordSchema, loginSchema } from "@/server/schemas/auth.schema";
import { zodFieldErrors, type ActionResult } from "@/server/schemas/common.schema";
import { authenticateAdmin, changeAdminPassword } from "@/server/services/auth.service";

async function resolveClientIp(): Promise<string> {
  const headerStore = await headers();
  const forwarded = headerStore.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || headerStore.get("x-real-ip")?.trim() || "unknown";
}

export async function loginAction(
  input: unknown,
): Promise<ActionResult<{ username: string; role: "admin" | "editor" }>> {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message || "Data login tidak valid.",
      fieldErrors: zodFieldErrors(parsed.error),
    };
  }

  const clientIp = await resolveClientIp();
  return authenticateAdmin(parsed.data.username, parsed.data.password, clientIp);
}

export async function logoutAction(): Promise<never> {
  await clearSessionCookie();
  redirect("/admin/login");
}

export async function changePasswordAction(input: unknown): Promise<ActionResult<null>> {
  try {
    const session = await requireAdmin();
    const parsed = changePasswordSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message || "Input password tidak valid.",
        fieldErrors: zodFieldErrors(parsed.error),
      };
    }

    const userId = Number(session.sub);
    if (!Number.isInteger(userId) || userId <= 0) {
      return { ok: false, error: "Identitas sesi tidak valid." };
    }

    return changeAdminPassword(
      userId,
      parsed.data.currentPassword,
      parsed.data.newPassword,
    );
  } catch (err) {
    if (err instanceof UnauthorizedError) {
      return { ok: false, code: "UNAUTHORIZED", error: err.message };
    }
    if (err instanceof ForbiddenError) {
      return { ok: false, code: "FORBIDDEN", error: err.message };
    }
    return { ok: false, error: "Terjadi kesalahan saat mengubah password." };
  }
}
