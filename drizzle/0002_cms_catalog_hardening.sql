ALTER TABLE "categories" ADD COLUMN IF NOT EXISTS "badge_label" text;
ALTER TABLE "categories" ADD COLUMN IF NOT EXISTS "sort_order" integer NOT NULL DEFAULT 0;
ALTER TABLE "categories" ADD COLUMN IF NOT EXISTS "is_active" boolean NOT NULL DEFAULT true;
ALTER TABLE "categories" ADD COLUMN IF NOT EXISTS "seo_title" text;
ALTER TABLE "categories" ADD COLUMN IF NOT EXISTS "seo_desc" text;
ALTER TABLE "categories" ADD COLUMN IF NOT EXISTS "updated_at" timestamp with time zone NOT NULL DEFAULT now();
ALTER TABLE "categories" ADD COLUMN IF NOT EXISTS "updated_by" integer REFERENCES "public"."users"("id") ON DELETE SET NULL;
--> statement-breakpoint
UPDATE "categories" SET "sort_order" = "id" WHERE "sort_order" = 0;
UPDATE "categories" SET "created_at" = now() WHERE "created_at" IS NULL;
ALTER TABLE "categories" ALTER COLUMN "created_at" SET NOT NULL;
ALTER TABLE "categories" ALTER COLUMN "created_at" SET DEFAULT now();
CREATE INDEX IF NOT EXISTS "idx_categories_active_sort" ON "categories" ("is_active", "sort_order");
--> statement-breakpoint
ALTER TABLE "products" ADD COLUMN IF NOT EXISTS "sort_order" integer NOT NULL DEFAULT 0;
ALTER TABLE "products" ADD COLUMN IF NOT EXISTS "created_by" integer REFERENCES "public"."users"("id") ON DELETE SET NULL;
ALTER TABLE "products" ADD COLUMN IF NOT EXISTS "updated_by" integer REFERENCES "public"."users"("id") ON DELETE SET NULL;
--> statement-breakpoint
UPDATE "products" SET "images" = '[]' WHERE "images" IS NULL;
ALTER TABLE "products" ALTER COLUMN "images" DROP DEFAULT;
ALTER TABLE "products" ALTER COLUMN "images" TYPE jsonb USING COALESCE("images"::jsonb, '[]'::jsonb);
ALTER TABLE "products" ALTER COLUMN "images" SET DEFAULT '[]'::jsonb;
ALTER TABLE "products" ALTER COLUMN "images" SET NOT NULL;
--> statement-breakpoint
UPDATE "products" SET "featured" = false WHERE "featured" IS NULL;
UPDATE "products" SET "created_at" = now() WHERE "created_at" IS NULL;
UPDATE "products" SET "updated_at" = now() WHERE "updated_at" IS NULL;
ALTER TABLE "products" ALTER COLUMN "featured" SET NOT NULL;
ALTER TABLE "products" ALTER COLUMN "featured" SET DEFAULT false;
ALTER TABLE "products" ALTER COLUMN "created_at" SET NOT NULL;
ALTER TABLE "products" ALTER COLUMN "created_at" SET DEFAULT now();
ALTER TABLE "products" ALTER COLUMN "updated_at" SET NOT NULL;
ALTER TABLE "products" ALTER COLUMN "updated_at" SET DEFAULT now();
ALTER TABLE "products" ALTER COLUMN "price" TYPE integer USING ROUND("price"::numeric)::integer;
--> statement-breakpoint
ALTER TABLE "products" DROP CONSTRAINT IF EXISTS "products_category_id_categories_id_fk";
ALTER TABLE "products" ADD CONSTRAINT "products_category_id_categories_id_fk"
  FOREIGN KEY ("category_id") REFERENCES "public"."categories"("id")
  ON UPDATE CASCADE ON DELETE RESTRICT;
--> statement-breakpoint
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_products_price_non_negative') THEN
    ALTER TABLE "products" ADD CONSTRAINT "chk_products_price_non_negative"
      CHECK ("price" IS NULL OR "price" >= 0);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_products_status') THEN
    ALTER TABLE "products" ADD CONSTRAINT "chk_products_status"
      CHECK ("status" IN ('draft', 'published', 'archived'));
  END IF;
END $$;
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "idx_products_category_id" ON "products" ("category_id");
CREATE INDEX IF NOT EXISTS "idx_products_status_featured_sort" ON "products" ("status", "featured", "sort_order");
--> statement-breakpoint
UPDATE "blogs" SET "tags" = '[]' WHERE "tags" IS NULL;
ALTER TABLE "blogs" ALTER COLUMN "tags" DROP DEFAULT;
ALTER TABLE "blogs" ALTER COLUMN "tags" TYPE jsonb USING COALESCE("tags"::jsonb, '[]'::jsonb);
ALTER TABLE "blogs" ALTER COLUMN "tags" SET DEFAULT '[]'::jsonb;
ALTER TABLE "blogs" ALTER COLUMN "tags" SET NOT NULL;
UPDATE "blogs" SET "created_at" = now() WHERE "created_at" IS NULL;
UPDATE "blogs" SET "updated_at" = now() WHERE "updated_at" IS NULL;
ALTER TABLE "blogs" ALTER COLUMN "created_at" SET NOT NULL;
ALTER TABLE "blogs" ALTER COLUMN "created_at" SET DEFAULT now();
ALTER TABLE "blogs" ALTER COLUMN "updated_at" SET NOT NULL;
ALTER TABLE "blogs" ALTER COLUMN "updated_at" SET DEFAULT now();
--> statement-breakpoint
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_blogs_status') THEN
    ALTER TABLE "blogs" ADD CONSTRAINT "chk_blogs_status"
      CHECK ("status" IN ('draft', 'published', 'scheduled'));
  END IF;
END $$;
CREATE INDEX IF NOT EXISTS "idx_blogs_status" ON "blogs" ("status");
--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "updated_at" timestamp with time zone NOT NULL DEFAULT now();
UPDATE "users" SET "created_at" = now() WHERE "created_at" IS NULL;
ALTER TABLE "users" ALTER COLUMN "created_at" SET NOT NULL;
ALTER TABLE "users" ALTER COLUMN "created_at" SET DEFAULT now();
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'chk_users_role') THEN
    ALTER TABLE "users" ADD CONSTRAINT "chk_users_role"
      CHECK ("role" IN ('admin', 'editor'));
  END IF;
END $$;
--> statement-breakpoint
UPDATE "testimonials" SET "featured" = false WHERE "featured" IS NULL;
UPDATE "testimonials" SET "created_at" = now() WHERE "created_at" IS NULL;
ALTER TABLE "testimonials" ALTER COLUMN "featured" SET NOT NULL;
ALTER TABLE "testimonials" ALTER COLUMN "featured" SET DEFAULT false;
ALTER TABLE "testimonials" ALTER COLUMN "created_at" SET NOT NULL;
ALTER TABLE "testimonials" ALTER COLUMN "created_at" SET DEFAULT now();
--> statement-breakpoint
ALTER TABLE "homepage_settings" ADD COLUMN IF NOT EXISTS "updated_at" timestamp with time zone NOT NULL DEFAULT now();
--> statement-breakpoint
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
--> statement-breakpoint
DROP TRIGGER IF EXISTS "trg_categories_updated_at" ON "public"."categories";
CREATE TRIGGER "trg_categories_updated_at"
  BEFORE UPDATE ON "public"."categories"
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
--> statement-breakpoint
DROP TRIGGER IF EXISTS "trg_products_updated_at" ON "public"."products";
CREATE TRIGGER "trg_products_updated_at"
  BEFORE UPDATE ON "public"."products"
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
--> statement-breakpoint
DROP TRIGGER IF EXISTS "trg_blogs_updated_at" ON "public"."blogs";
CREATE TRIGGER "trg_blogs_updated_at"
  BEFORE UPDATE ON "public"."blogs"
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
--> statement-breakpoint
DROP TRIGGER IF EXISTS "trg_users_updated_at" ON "public"."users";
CREATE TRIGGER "trg_users_updated_at"
  BEFORE UPDATE ON "public"."users"
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
--> statement-breakpoint
DROP TRIGGER IF EXISTS "trg_homepage_settings_updated_at" ON "public"."homepage_settings";
CREATE TRIGGER "trg_homepage_settings_updated_at"
  BEFORE UPDATE ON "public"."homepage_settings"
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
