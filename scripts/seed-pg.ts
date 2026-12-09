import "dotenv/config";
import { db } from "../src/db/index";
import * as schema from "../src/db/schema";
import seedData from "../src/data/seed.json";

type ProductInsert = typeof schema.products.$inferInsert;
type BlogInsert = typeof schema.blogs.$inferInsert;
type TestimonialInsert = typeof schema.testimonials.$inferInsert;
type HomepageSettingInsert = typeof schema.homepageSettings.$inferInsert;

async function seedDatabase() {
  console.log("Starting database seeding...");

  await db.delete(schema.users);
  await db.delete(schema.products);
  await db.delete(schema.blogs);
  await db.delete(schema.testimonials);
  await db.delete(schema.homepageSettings);
  await db.delete(schema.categories);

  console.log("Cleared existing data.");

  for (const cat of seedData.categories) {
    await db.insert(schema.categories).values(cat);
  }
  for (const prod of seedData.products as ProductInsert[]) {
    await db.insert(schema.products).values(prod);
  }
  for (const blog of seedData.blogs as BlogInsert[]) {
    await db.insert(schema.blogs).values(blog);
  }
  for (const t of seedData.testimonials as TestimonialInsert[]) {
    await db.insert(schema.testimonials).values(t);
  }
  for (const s of seedData.homepageSettings as HomepageSettingInsert[]) {
    await db.insert(schema.homepageSettings).values(s);
  }
  await db.insert(schema.users).values({
    username: "admin",
    passwordHash: "$2b$10$0qKFdkvPFaWdIfMmDJBgpeKAkok.V8ng3wxgQvclnsFpkWX5iI9DK",
    role: "admin",
  });

  console.log("Seeded database successfully from seed.json");
  process.exit(0);
}

seedDatabase().catch((e) => {
  console.error("Seed error:", e);
  process.exit(1);
});
