import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export const SESSION_COOKIE_NAME = "wiencraft_session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 8; // 8 hours

export type SessionRole = "admin" | "editor";

export interface SessionPayload {
  sub: string;
  username: string;
  role: SessionRole;
}

export class UnauthorizedError extends Error {
  constructor(message = "Sesi tidak valid. Silakan login terlebih dahulu.") {
    super(message);
    this.name = "UnauthorizedError";
  }
}

export class ForbiddenError extends Error {
  constructor(message = "Anda tidak memiliki izin untuk aksi ini.") {
    super(message);
    this.name = "ForbiddenError";
  }
}

/**
 * Resolve the JWT signing secret from ADMIN_SECRET.
 * Fails fast if missing or shorter than 32 characters (zero hardcoded fallback).
 */
export function getAuthSecret(): Uint8Array {
  const adminSecret = process.env.ADMIN_SECRET;
  if (!adminSecret || adminSecret.length < 32) {
    throw new Error("ADMIN_SECRET environment variable must be set and at least 32 characters long");
  }
  return new TextEncoder().encode(adminSecret);
}

export async function createSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({
    username: payload.username,
    role: payload.role,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime("8h")
    .sign(getAuthSecret());
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  const secret = getAuthSecret();
  try {
    const { payload } = await jwtVerify(token, secret, {
      algorithms: ["HS256"],
      clockTolerance: 30,
    });
    const sub = payload.sub;
    const username = payload.username;
    const role = payload.role;

    if (
      typeof sub !== "string" ||
      sub.length === 0 ||
      typeof username !== "string" ||
      username.length === 0 ||
      (role !== "admin" && role !== "editor")
    ) {
      return null;
    }

    return { sub, username, role };
  } catch {
    return null;
  }
}

export async function setSessionCookie(token: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export async function requireAdmin(): Promise<SessionPayload> {
  const session = await getSession();
  if (!session) {
    throw new UnauthorizedError();
  }
  if (session.role !== "admin") {
    throw new ForbiddenError();
  }
  return session;
}

export async function requireAdminPage(): Promise<SessionPayload> {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    redirect("/admin/login");
  }
  return session;
}
