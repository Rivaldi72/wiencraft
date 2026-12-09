const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000; // 15 minutes

const globalForRateLimit = globalThis as typeof globalThis & {
  __wiencraft_login_attempts__?: Map<string, number[]>;
};

const attemptsMap =
  globalForRateLimit.__wiencraft_login_attempts__ ?? new Map<string, number[]>();
globalForRateLimit.__wiencraft_login_attempts__ = attemptsMap;

function buildKey(ip: string, username: string): string {
  const normalizedIp = ip.trim() || "unknown";
  const normalizedUser = username.trim().toLowerCase() || "unknown";
  return `${normalizedIp}:${normalizedUser}`;
}

function pruneExpired(now: number): void {
  const cutoff = now - WINDOW_MS;
  for (const [key, timestamps] of attemptsMap.entries()) {
    const valid = timestamps.filter((ts) => ts > cutoff);
    if (valid.length === 0) {
      attemptsMap.delete(key);
    } else if (valid.length !== timestamps.length) {
      attemptsMap.set(key, valid);
    }
  }
}

export function checkLoginRateLimit(
  ip: string,
  username: string,
): { allowed: boolean; retryAfterSeconds?: number } {
  const now = Date.now();
  pruneExpired(now);

  const key = buildKey(ip, username);
  const timestamps = attemptsMap.get(key) ?? [];

  if (timestamps.length >= MAX_ATTEMPTS) {
    const oldestRelevant = timestamps[0];
    const retryAfterMs = Math.max(1_000, oldestRelevant + WINDOW_MS - now);
    return {
      allowed: false,
      retryAfterSeconds: Math.ceil(retryAfterMs / 1000),
    };
  }

  return { allowed: true };
}

export function recordFailedLogin(ip: string, username: string): void {
  const now = Date.now();
  pruneExpired(now);

  const key = buildKey(ip, username);
  const existing = attemptsMap.get(key) ?? [];
  existing.push(now);
  attemptsMap.set(key, existing);
}

export function clearLoginRateLimit(ip: string, username: string): void {
  const key = buildKey(ip, username);
  attemptsMap.delete(key);
}
