import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { listPublishedBlogs } from "@/server/repositories/blogs.repo";

export const metadata: Metadata = {
  title: "Blog & Inspirasi",
  description:
    "Inspirasi hadiah, tips perawatan, dan cerita seputar kerajinan rajut handmade premium dari WienCraft.",
  alternates: {
    canonical: "/blog",
  },
};

export const dynamic = "force-dynamic";

export default async function BlogPage() {
  const posts = await listPublishedBlogs();

  return (
    <div className="min-h-dvh bg-[oklch(0.975_0.012_80)]">
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 pt-8 sm:pt-14 pb-16 sm:pb-24">
        <div className="mb-8 sm:mb-14">
          <div className="inline-flex items-center gap-2 mb-3">
            <span className="w-6 h-px bg-[oklch(0.60_0.12_40)]" />
            <span className="text-[11px] tracking-[0.22em] uppercase font-medium text-[oklch(0.60_0.12_40)]">
              Journal
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-[oklch(0.18_0.015_60)]">
            Blog <span className="italic text-[oklch(0.60_0.12_40)]">WienCraft</span>
          </h1>
          <p className="text-sm sm:text-base text-[oklch(0.50_0.02_70)] mt-2 max-w-xl">
            Inspirasi hadiah, tips perawatan rajutan, dan cerita di balik setiap karya handmade.
          </p>
        </div>

        {posts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {posts.map((b) => (
              <article key={b.id} className="min-w-0">
                <Link href={`/blog/${b.slug}`} className="block group">
                  <div className="relative aspect-video rounded-[1.5rem] overflow-hidden bg-[oklch(0.90_0.025_75)] mb-4">
                    <Image
                      src={b.thumbnail || "/placeholder-craft.svg"}
                      alt={b.title}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                      sizes="(max-width:768px) 100vw, 33vw"
                    />
                  </div>
                  <span className="inline-block text-[10px] tracking-widest uppercase font-bold px-3 py-1 bg-[oklch(0.60_0.12_40/12%)] text-[oklch(0.60_0.12_40)] rounded-full">
                    {b.category || "Artikel"}
                  </span>
                  <h2 className="font-serif text-xl font-bold text-[oklch(0.18_0.015_60)] group-hover:text-[oklch(0.60_0.12_40)] transition-colors mt-3 line-clamp-2">
                    {b.title}
                  </h2>
                  {b.excerpt && (
                    <p className="text-sm text-[oklch(0.45_0.02_70)] mt-2 line-clamp-2 leading-relaxed">
                      {b.excerpt}
                    </p>
                  )}
                </Link>
              </article>
            ))}
          </div>
        ) : (
          <div className="text-center py-24 rounded-[2rem] border-2 border-dashed border-[oklch(0.87_0.022_75)] bg-white/40">
            <p className="text-[oklch(0.45_0.02_70)]">Belum ada artikel yang dipublikasikan.</p>
          </div>
        )}
      </section>
    </div>
  );
}
