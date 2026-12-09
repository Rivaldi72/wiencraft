import Link from "next/link";
import type { Metadata } from "next";
import Image from "next/image";
import { Search } from "lucide-react";
import { MotionDiv } from "@/components/motion-wrapper";
import { formatRupiah } from "@/lib/format";
import { listActiveCategoriesWithCounts } from "@/server/repositories/categories.repo";
import {
  listPublishedProducts,
  type ProductSort,
} from "@/server/repositories/products.repo";

export const metadata: Metadata = {
  title: "Katalog Produk Kerajinan Rajut Premium",
  description:
    "Jelajahi koleksi lengkap produk rajut handmade premium dari WienCraft. Tas, dompet, boneka, dan aksesoris unik lainnya.",
  alternates: {
    canonical: "/products",
  },
};

export const dynamic = "force-dynamic";

function buildProductsHref(params: {
  category?: string;
  q?: string;
  sort?: ProductSort;
  page?: number;
}): string {
  const sp = new URLSearchParams();
  if (params.category) sp.set("category", params.category);
  if (params.q) sp.set("q", params.q);
  if (params.sort && params.sort !== "featured") sp.set("sort", params.sort);
  if (params.page && params.page > 1) sp.set("page", String(params.page));
  const qs = sp.toString();
  return qs ? `/products?${qs}` : "/products";
}

function parseSort(raw?: string): ProductSort {
  if (raw === "newest" || raw === "price-asc" || raw === "price-desc") {
    return raw;
  }
  return "featured";
}

const SORT_OPTIONS: Array<{ value: ProductSort; label: string }> = [
  { value: "featured", label: "Pilihan Utama" },
  { value: "newest", label: "Terbaru" },
  { value: "price-asc", label: "Harga Terendah" },
  { value: "price-desc", label: "Harga Tertinggi" },
];

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string; sort?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const categorySlug = sp.category?.trim() || undefined;
  const query = sp.q?.trim() || undefined;
  const sort = parseSort(sp.sort);
  const parsedPage = Number(sp.page);
  const page = Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  const [cats, catalog] = await Promise.all([
    listActiveCategoriesWithCounts(),
    listPublishedProducts({
      categorySlug,
      query,
      sort,
      page,
      pageSize: 12,
    }),
  ]);

  return (
    <div className="min-h-dvh bg-[oklch(0.975_0.012_80)]">
      <section className="pt-8 sm:pt-14 pb-16 sm:pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
          {/* Header & Search */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 sm:gap-8 mb-8 sm:mb-12">
            <div>
              <div className="inline-flex items-center gap-2 mb-3">
                <span className="w-6 h-px bg-[oklch(0.60_0.12_40)]" />
                <span className="text-[11px] tracking-[0.22em] uppercase font-medium text-[oklch(0.60_0.12_40)]">
                  Katalog Lengkap
                </span>
              </div>
              <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[oklch(0.18_0.015_60)] leading-tight">
                Koleksi <span className="italic text-[oklch(0.60_0.12_40)]">Artisan</span>
              </h1>
              {catalog.activeCategory && (
                <p className="text-sm text-[oklch(0.45_0.02_70)] mt-2">
                  Menampilkan kategori{" "}
                  <strong className="text-[oklch(0.18_0.015_60)]">
                    {catalog.activeCategory.name}
                  </strong>{" "}
                  ({catalog.total} produk)
                </p>
              )}
            </div>

            <search className="w-full md:w-80">
              <form action="/products" method="get" className="relative flex items-center gap-2">
                {categorySlug ? <input type="hidden" name="category" value={categorySlug} /> : null}
                {sort !== "featured" ? <input type="hidden" name="sort" value={sort} /> : null}
                <div className="relative flex-1 min-w-0">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[oklch(0.50_0.02_70)] pointer-events-none" />
                  <input
                    name="q"
                    type="search"
                    aria-label="Cari produk atau bahan"
                    placeholder="Cari produk atau bahan..."
                    defaultValue={query ?? ""}
                    className="w-full min-h-11 pl-11 pr-4 py-2.5 rounded-full border border-[oklch(0.87_0.022_75)] bg-white/70 focus:outline-none focus:ring-2 focus:ring-[oklch(0.60_0.12_40/30%)] transition-all text-base sm:text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="md:hidden shrink-0 min-h-11 px-4 rounded-full bg-[oklch(0.18_0.015_60)] text-[oklch(0.975_0.012_80)] text-xs font-semibold hover:bg-[oklch(0.28_0.01_60)] transition-colors"
                >
                  Cari
                </button>
              </form>
            </search>
          </div>

          <div className="flex flex-col lg:flex-row gap-8 lg:gap-12">
            {/* Sidebar Filters */}
            <aside className="w-full lg:w-64 shrink-0 min-w-0">
              <div className="lg:sticky lg:top-28 space-y-6 lg:space-y-8">
                <div>
                  <h2 className="text-[10px] tracking-[0.22em] uppercase font-bold text-[oklch(0.40_0.02_65)] mb-3 lg:mb-4">
                    Kategori
                  </h2>
                  <div className="flex flex-nowrap lg:flex-col gap-2 overflow-x-auto pb-2 lg:pb-0 -mx-4 px-4 sm:mx-0 sm:px-0 lg:overflow-visible">
                    <Link
                      href={buildProductsHref({ q: query, sort })}
                      className={`shrink-0 inline-flex items-center min-h-11 px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                        !categorySlug
                          ? "bg-[oklch(0.18_0.015_60)] text-[oklch(0.975_0.012_80)]"
                          : "bg-white/60 lg:bg-transparent border border-[oklch(0.87_0.022_75)] lg:border-0 text-[oklch(0.45_0.02_70)] hover:bg-[oklch(0.90_0.025_75)]"
                      }`}
                    >
                      Semua Produk
                    </Link>
                    {cats.map((c) => (
                      <Link
                        key={c.id}
                        href={buildProductsHref({ category: c.slug, q: query, sort })}
                        className={`shrink-0 flex items-center justify-between min-h-11 px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                          categorySlug === c.slug
                            ? "bg-[oklch(0.18_0.015_60)] text-[oklch(0.975_0.012_80)]"
                            : "bg-white/60 lg:bg-transparent border border-[oklch(0.87_0.022_75)] lg:border-0 text-[oklch(0.45_0.02_70)] hover:bg-[oklch(0.90_0.025_75)]"
                        }`}
                      >
                        <span>{c.name}</span>
                        <span className="text-xs opacity-70 ml-2">{c.productCount}</span>
                      </Link>
                    ))}
                  </div>
                </div>

                <div>
                  <h2 className="text-[10px] tracking-[0.22em] uppercase font-bold text-[oklch(0.40_0.02_65)] mb-2.5 lg:mb-3">
                    Urutkan
                  </h2>
                  <div className="flex flex-nowrap lg:flex-col gap-2 overflow-x-auto pb-1.5 lg:pb-0 -mx-4 px-4 sm:mx-0 sm:px-0 lg:overflow-visible">
                    {SORT_OPTIONS.map((opt) => (
                      <Link
                        key={opt.value}
                        href={buildProductsHref({
                          category: categorySlug,
                          q: query,
                          sort: opt.value,
                        })}
                        className={`shrink-0 inline-flex items-center min-h-10 px-4 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
                          sort === opt.value
                            ? "bg-[oklch(0.60_0.12_40/15%)] text-[oklch(0.60_0.12_40)] font-semibold"
                            : "bg-white/50 lg:bg-transparent text-[oklch(0.45_0.02_70)] hover:bg-[oklch(0.90_0.025_75)]"
                        }`}
                      >
                        {opt.label}
                      </Link>
                    ))}
                  </div>
                </div>

                <div className="hidden lg:block p-6 rounded-[1.5rem] bg-[oklch(0.60_0.12_40/8%)] border border-[oklch(0.60_0.12_40/15%)]">
                  <p className="text-xs font-medium text-[oklch(0.28_0.01_60)] leading-relaxed">
                    Setiap produk adalah hasil karya tangan yang membutuhkan waktu 3-7 hari
                    pengerjaan untuk kualitas terbaik.
                  </p>
                </div>
              </div>
            </aside>

            {/* Products Grid */}
            <div className="flex-1 min-w-0">
              {catalog.categoryNotFound ? (
                <div className="text-center py-20 sm:py-28 px-6 rounded-[2rem] border-2 border-dashed border-[oklch(0.87_0.022_75)] bg-white/40">
                  <h2 className="font-serif text-2xl font-bold text-[oklch(0.18_0.015_60)] mb-2">
                    Kategori tidak ditemukan
                  </h2>
                  <p className="text-sm text-[oklch(0.45_0.02_70)] mb-6">
                    Kategori yang Anda cari belum tersedia atau sudah tidak aktif.
                  </p>
                  <Link
                    href="/products"
                    className="inline-flex items-center min-h-11 px-6 py-2.5 rounded-full bg-[oklch(0.60_0.12_40)] text-[oklch(0.975_0.012_80)] text-sm font-semibold hover:bg-[oklch(0.54_0.13_40)] transition-colors"
                  >
                    Lihat Semua Koleksi
                  </Link>
                </div>
              ) : catalog.items.length > 0 ? (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6 sm:gap-8">
                    {catalog.items.map((p, i) => (
                      <MotionDiv
                        key={p.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: Math.min(i, 6) * 0.05 }}
                        className="min-w-0"
                      >
                        <div className="group">
                          <Link href={`/products/${p.slug}`} className="block">
                            <div className="aspect-[4/5] relative rounded-[1.5rem] sm:rounded-[2rem] overflow-hidden bg-[oklch(0.90_0.025_75)] mb-4 sm:mb-5">
                              <Image
                                src={p.images?.[0] || "/placeholder-craft.svg"}
                                alt={p.name}
                                fill
                                className="object-cover transition-transform duration-700 group-hover:scale-105"
                                sizes="(max-width:768px) 100vw, (max-width:1200px) 50vw, 33vw"
                              />
                              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors pointer-events-none" />

                              {p.featured && (
                                <div className="absolute top-4 left-4 pointer-events-none">
                                  <span className="px-3 py-1 rounded-full bg-[oklch(0.60_0.12_40)] text-[oklch(0.975_0.012_80)] text-[9px] tracking-widest uppercase font-bold shadow-lg">
                                    Unggulan
                                  </span>
                                </div>
                              )}
                            </div>
                          </Link>

                          <div className="px-1 sm:px-2 min-w-0">
                            <div className="flex items-start justify-between gap-4 mb-1">
                              <Link href={`/products/${p.slug}`} className="min-w-0">
                                <h3 className="font-serif text-lg sm:text-xl font-bold text-[oklch(0.18_0.015_60)] group-hover:text-[oklch(0.60_0.12_40)] transition-colors break-words">
                                  {p.name}
                                </h3>
                              </Link>
                            </div>
                            <div className="flex items-center justify-between gap-2 flex-wrap">
                              <p className="text-sm font-medium text-[oklch(0.60_0.12_40)]">
                                {formatRupiah(p.price)}
                              </p>
                              {p.categoryName && (
                                <span className="text-[10px] uppercase tracking-wider text-[oklch(0.50_0.02_70)] font-semibold">
                                  {p.categoryName}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </MotionDiv>
                    ))}
                  </div>

                  {/* Pagination */}
                  {catalog.totalPages > 1 && (
                    <div className="mt-12 sm:mt-14 flex flex-wrap items-center justify-center gap-3">
                      {catalog.page > 1 && (
                        <Link
                          href={buildProductsHref({
                            category: categorySlug,
                            q: query,
                            sort,
                            page: catalog.page - 1,
                          })}
                          className="inline-flex items-center min-h-11 px-5 py-2 rounded-full border border-[oklch(0.87_0.022_75)] text-sm font-medium text-[oklch(0.28_0.01_60)] hover:bg-[oklch(0.90_0.025_75)] transition-colors"
                        >
                          ← Sebelumnya
                        </Link>
                      )}
                      <span className="text-xs font-medium text-[oklch(0.50_0.02_70)] px-3">
                        Halaman {catalog.page} dari {catalog.totalPages}
                      </span>
                      {catalog.page < catalog.totalPages && (
                        <Link
                          href={buildProductsHref({
                            category: categorySlug,
                            q: query,
                            sort,
                            page: catalog.page + 1,
                          })}
                          className="inline-flex items-center min-h-11 px-5 py-2 rounded-full border border-[oklch(0.87_0.022_75)] text-sm font-medium text-[oklch(0.28_0.01_60)] hover:bg-[oklch(0.90_0.025_75)] transition-colors"
                        >
                          Berikutnya →
                        </Link>
                      )}
                    </div>
                  )}
                </>
              ) : (
                <div className="text-center py-20 sm:py-28 px-6 rounded-[2rem] border-2 border-dashed border-[oklch(0.87_0.022_75)] bg-white/40">
                  <p className="text-[oklch(0.45_0.02_70)] font-medium">
                    Tidak ada produk yang sesuai dengan pencarian Anda.
                  </p>
                  <Link
                    href="/products"
                    className="text-sm font-bold text-[oklch(0.60_0.12_40)] mt-4 inline-flex items-center min-h-11 px-4 underline underline-offset-4"
                  >
                    Reset filter &amp; lihat semua koleksi
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
