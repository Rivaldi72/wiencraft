import { config } from "dotenv";
import { hash } from "bcryptjs";
import { eq } from "drizzle-orm";
import { users } from "../src/db/schema";

if (!process.env.DATABASE_URL) {
  config({ path: ".env.local" });
  config();
}

async function main() {
  const newPassword = process.env.NEW_ADMIN_PASSWORD;
  if (!newPassword || newPassword.length < 12) {
    throw new Error("NEW_ADMIN_PASSWORD env var is required (minimum 12 characters).");
  }

  const targetUsername = process.env.ADMIN_USERNAME || "admin";
  const passwordHash = await hash(newPassword, 12);

  const { db, pool } = await import("../src/db/index");
  try {
    const updated = await db
      .update(users)
      .set({ passwordHash })
      .where(eq(users.username, targetUsername))
      .returning({ id: users.id, username: users.username });

    if (updated.length === 0) {
      throw new Error(`User '${targetUsername}' not found.`);
    }

    console.log(`Admin password rotated successfully for user '${updated[0].username}'.`);
  } finally {
    await pool.end();
  }
}

main().catch((err) => {
  console.error("Failed to rotate admin password:", err instanceof Error ? err.message : err);
  process.exit(1);
});
