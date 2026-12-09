import { hashPassword, verifyPassword } from "@/server/auth/password";
import {
  checkLoginRateLimit,
  clearLoginRateLimit,
  recordFailedLogin,
} from "@/server/auth/rate-limit";
import { createSessionToken, setSessionCookie, type SessionRole } from "@/server/auth/session";
import { getUserById, getUserByUsername, updateUserPassword } from "@/server/repositories/users.repo";
import type { ActionResult } from "@/server/schemas/common.schema";

export async function authenticateAdmin(
  username: string,
  password: string,
  clientIp: string,
): Promise<ActionResult<{ username: string; role: SessionRole }>> {
  const rateCheck = checkLoginRateLimit(clientIp, username);
  if (!rateCheck.allowed) {
    const minutes = Math.ceil((rateCheck.retryAfterSeconds ?? 60) / 60);
    return {
      ok: false,
      code: "RATE_LIMITED",
      error: `Terlalu banyak percobaan login gagal. Coba lagi dalam ${minutes} menit.`,
    };
  }

  const user = await getUserByUsername(username);
  const passwordValid =
    user !== null &&
    user.role === "admin" &&
    (await verifyPassword(password, user.passwordHash));

  if (!passwordValid || !user) {
    recordFailedLogin(clientIp, username);
    return {
      ok: false,
      code: "INVALID_CREDENTIALS",
      error: "Username atau password salah.",
    };
  }

  clearLoginRateLimit(clientIp, username);

  const token = await createSessionToken({
    sub: String(user.id),
    username: user.username,
    role: user.role,
  });
  await setSessionCookie(token);

  return {
    ok: true,
    data: { username: user.username, role: user.role },
    message: "Login berhasil.",
  };
}

export async function changeAdminPassword(
  userId: number,
  currentPassword: string,
  newPassword: string,
): Promise<ActionResult<null>> {
  const user = await getUserById(userId);
  if (!user || user.role !== "admin") {
    return { ok: false, error: "Akun admin tidak ditemukan." };
  }

  const valid = await verifyPassword(currentPassword, user.passwordHash);
  if (!valid) {
    return {
      ok: false,
      error: "Password saat ini tidak sesuai.",
      fieldErrors: { currentPassword: ["Password saat ini tidak sesuai."] },
    };
  }

  const nextHash = await hashPassword(newPassword);
  await updateUserPassword(user.id, nextHash);

  return {
    ok: true,
    data: null,
    message: "Password berhasil diperbarui.",
  };
}
