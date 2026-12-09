import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

export function getJwtSecret(): Uint8Array {
  const adminSecret = process.env.ADMIN_SECRET;
  if (!adminSecret) {
    throw new Error("ADMIN_SECRET environment variable is required");
  }
  return new TextEncoder().encode(adminSecret);
}

export async function createToken(username: string, role: string) {
  return new SignJWT({ username, role })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("8h")
    .sign(getJwtSecret());
}

export async function verifyToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret(), { clockTolerance: 60 });
    return payload as { username: string; role: string };
  } catch {
    return null;
  }
}

export async function getSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get("wiencraft_token")?.value;
  if (!token) return null;
  return verifyToken(token);
}

export async function requireAuth() {
  const session = await getSession();
  if (!session) throw new Error("Unauthorized");
  return session;
}
