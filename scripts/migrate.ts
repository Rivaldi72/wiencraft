import { config } from "dotenv";
import { migrate } from "drizzle-orm/node-postgres/migrator";

if (!process.env.DATABASE_URL) {
  config({ path: ".env.local" });
  config();
}

async function main() {
  const { db, pool } = await import("../src/db/index");
  try {
    console.log("Running Drizzle PostgreSQL migrations...");
    await migrate(db, { migrationsFolder: "./drizzle" });
    const res = await pool.query<{ id: number; hash: string; created_at: string }>(
      'SELECT id, hash, created_at FROM "drizzle"."__drizzle_migrations" ORDER BY id ASC',
    );
    console.log(`Migrations verified (${res.rowCount} applied total).`);
  } finally {
    await pool.end();
  }
}

main().catch((err) => {
  console.error("Migration failed:", err);
  process.exit(1);
});
