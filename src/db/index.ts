import { Pool } from "pg";
import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import * as schema from "./schema";
import * as relations from "./relations";

type DbSchema = typeof schema & typeof relations;
type AppDb = NodePgDatabase<DbSchema>;

const globalForDb = globalThis as typeof globalThis & {
  __wiencraft_pg_pool__?: Pool;
  __wiencraft_db__?: AppDb;
};

function getPool(): Pool {
  if (globalForDb.__wiencraft_pg_pool__) {
    return globalForDb.__wiencraft_pg_pool__;
  }

  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL environment variable is required");
  }

  const createdPool = new Pool({
    connectionString,
    max: 10,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 5_000,
  });
  globalForDb.__wiencraft_pg_pool__ = createdPool;
  return createdPool;
}

function getDb(): AppDb {
  if (globalForDb.__wiencraft_db__) {
    return globalForDb.__wiencraft_db__;
  }

  const createdDb = drizzle(getPool(), { schema: { ...schema, ...relations } });
  globalForDb.__wiencraft_db__ = createdDb;
  return createdDb;
}

export const pool: Pool = new Proxy({} as Pool, {
  get(_target, prop) {
    const instance = getPool();
    const value = Reflect.get(instance, prop, instance);
    return typeof value === "function" ? value.bind(instance) : value;
  },
});

export const db: AppDb = new Proxy({} as AppDb, {
  get(_target, prop) {
    const instance = getDb();
    const value = Reflect.get(instance, prop, instance);
    return typeof value === "function" ? value.bind(instance) : value;
  },
});
