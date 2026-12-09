import { Pool } from "pg";
import { drizzle } from "drizzle-orm/node-postgres";
import * as schema from "./schema";
import * as relations from "./relations";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL environment variable is required");
}

const globalForDb = globalThis as typeof globalThis & {
  __wiencraft_pg_pool__?: Pool;
};

export const pool =
  globalForDb.__wiencraft_pg_pool__ ??
  new Pool({
    connectionString,
    max: 10,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 5_000,
  });

globalForDb.__wiencraft_pg_pool__ = pool;

export const db = drizzle(pool, { schema: { ...schema, ...relations } });
