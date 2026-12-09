import { unstable_cache } from "next/cache";
import { BlogPreview } from "@/components/sections/blog-preview";
import { Categories } from "@/components/sections/categories";
import { CTABanner } from "@/components/sections/cta-banner";
import { FeaturedProducts } from "@/components/sections/featured-products";
import { Hero } from "@/components/sections/hero";
import { ProcessSection } from "@/components/sections/process-section";
import { Testimonials } from "@/components/sections/testimonials";
import { WhyWienCraft } from "@/components/sections/why-wiencraft";
import { CACHE_TAGS } from "@/server/cache";
import { getLatestPublishedBlog } from "@/server/repositories/blogs.repo";
import { listActiveCategoriesWithCounts } from "@/server/repositories/categories.repo";
import { listFeaturedProducts } from "@/server/repositories/products.repo";
import { listFeaturedTestimonials } from "@/server/repositories/testimonials.repo";

export const dynamic = "force-dynamic";

const getCachedCategories = unstable_cache(
  () => listActiveCategoriesWithCounts(),
  ["home-categories"],
  { tags: [CACHE_TAGS.categories, CACHE_TAGS.products], revalidate: 300 },
);

const getCachedFeaturedProducts = unstable_cache(
  () => listFeaturedProducts(4),
  ["home-featured-products"],
  { tags: [CACHE_TAGS.products, CACHE_TAGS.categories], revalidate: 300 },
);

const getCachedLatestBlog = unstable_cache(
  () => getLatestPublishedBlog(),
  ["home-latest-blog"],
  { tags: [CACHE_TAGS.blogs], revalidate: 300 },
);

const getCachedTestimonials = unstable_cache(
  () => listFeaturedTestimonials(3),
  ["home-testimonials"],
  { tags: [CACHE_TAGS.testimonials], revalidate: 300 },
);

export default async function HomePage() {
  const [categories, featuredProducts, latestBlog, testimonials] = await Promise.all([
    getCachedCategories(),
    getCachedFeaturedProducts(),
    getCachedLatestBlog(),
    getCachedTestimonials(),
  ]);

  return (
    <>
      <Hero />
      <WhyWienCraft />
      <Categories categories={categories} />
      <FeaturedProducts products={featuredProducts} />
      <ProcessSection />
      <Testimonials items={testimonials} />
      <BlogPreview post={latestBlog} />
      <CTABanner />
    </>
  );
}
