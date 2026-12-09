import { config } from "dotenv";
import { hash } from "bcryptjs";
import { count, eq, sql } from "drizzle-orm";
import * as schema from "../src/db/schema";
import seedData from "../src/data/seed.json";

if (!process.env.DATABASE_URL) {
  config({ path: ".env.local" });
  config();
}

type CategoryInsert = typeof schema.categories.$inferInsert;
type ProductInsert = typeof schema.products.$inferInsert;
type BlogInsert = typeof schema.blogs.$inferInsert;
type TestimonialInsert = typeof schema.testimonials.$inferInsert;
type HomepageSettingInsert = typeof schema.homepageSettings.$inferInsert;

const SEQUENCE_TABLES = [
  "categories",
  "products",
  "blogs",
  "testimonials",
  "homepage_settings",
  "users",
] as const;

async function main() {
  const { db, pool } = await import("../src/db/index");
  try {
    console.log("Starting idempotent database seeding...");

    await db.transaction(async (tx) => {
      for (const cat of seedData.categories as CategoryInsert[]) {
        await tx
          .insert(schema.categories)
          .values({
            ...cat,
            sortOrder: cat.sortOrder ?? cat.id ?? 0,
            isActive: cat.isActive ?? true,
          })
          .onConflictDoNothing({ target: schema.categories.slug });
      }

      for (const prod of seedData.products as ProductInsert[]) {
        await tx
          .insert(schema.products)
          .values({
            ...prod,
            status: prod.status ?? "draft",
            featured: prod.featured ?? false,
            images: prod.images ?? [],
          })
          .onConflictDoNothing({ target: schema.products.slug });
      }

      for (const blog of seedData.blogs as BlogInsert[]) {
        await tx
          .insert(schema.blogs)
          .values({
            ...blog,
            status: blog.status ?? "draft",
            tags: blog.tags ?? [],
          })
          .onConflictDoNothing({ target: schema.blogs.slug });
      }

      for (const setting of seedData.homepageSettings as HomepageSettingInsert[]) {
        await tx
          .insert(schema.homepageSettings)
          .values(setting)
          .onConflictDoNothing({ target: schema.homepageSettings.key });
      }

      const [{ total: testimonialCount }] = await tx
        .select({ total: count() })
        .from(schema.testimonials);

      if (testimonialCount === 0) {
        for (const item of seedData.testimonials as TestimonialInsert[]) {
          await tx.insert(schema.testimonials).values({
            ...item,
            featured: item.featured ?? false,
          });
        }
      }

      const existingAdmin = await tx
        .select({ id: schema.users.id })
        .from(schema.users)
        .where(eq(schema.users.username, "admin"))
        .limit(1);

      if (existingAdmin.length === 0) {
        const seedAdminPassword = process.env.SEED_ADMIN_PASSWORD;
        if (seedAdminPassword && seedAdminPassword.length >= 12) {
          const passwordHash = await hash(seedAdminPassword, 12);
          await tx
            .insert(schema.users)
            .values({
              username: "admin",
              passwordHash,
              role: "admin",
            })
            .onConflictDoNothing({ target: schema.users.username });
        } else {
          console.warn(
            "Admin user does not exist and SEED_ADMIN_PASSWORD (>=12 chars) is unset; skipping admin user creation.",
          );
        }
      }

      for (const tableName of SEQUENCE_TABLES) {
        const qualified = `public.${tableName}`;
        await tx.execute(
          sql.raw(
            `SELECT setval(pg_get_serial_sequence('${qualified}', 'id'), COALESCE((SELECT MAX(id) FROM ${qualified}), 1), (SELECT COUNT(*) > 0 FROM ${qualified}))`,
          ),
        );
      }
    });

    console.log("Idempotent seed completed cleanly.");
  } finally {
    await pool.end();
  }
}

main().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});
