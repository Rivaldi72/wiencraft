import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { testimonials, type Testimonial } from "@/db/schema";

export async function listFeaturedTestimonials(limit = 3): Promise<Testimonial[]> {
  return db
    .select()
    .from(testimonials)
    .where(eq(testimonials.featured, true))
    .orderBy(asc(testimonials.id))
    .limit(limit);
}

export async function listAllTestimonials(): Promise<Testimonial[]> {
  return db.select().from(testimonials).orderBy(asc(testimonials.id));
}
