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
    <div className="min-h-screen bg-[oklch(0.975_0.012_80)]">
      <section className="pt-14 pb-24">
        <div className="max-w-7xl mx-auto px-6 lg:px-10">
          {/* Header & Search */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-12">
            <div>
              <div className="inline-flex items-center gap-2 mb-3">
                <span className="w-6 h-px bg-[oklch(0.60_0.12_40)]" />
                <span className="text-[11px] tracking-[0.22em] uppercase font-medium text-[oklch(0.60_0.12_40)]">
                  Katalog Lengkap
                </span>
              </div>
              <h1 className="font-serif text-4xl lg:text-5xl font-bold text-[oklch(0.18_0.015_60)] leading-tight">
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

            <form action="/products" method="get" className="relative w-full md:w-80">
              {categorySlug ? <input type="hidden" name="category" value={categorySlug} /> : null}
              {sort !== "featured" ? <input type="hidden" name="sort" value={sort} /> : null}
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[oklch(0.50_0.02_70)]" />
              <input
                name="q"
                type="text"
                placeholder="Cari produk atau bahan..."
                defaultValue={query ?? ""}
                className="w-full pl-11 pr-4 py-3 rounded-full border border-[oklch(0.87_0.022_75)] bg-white/70 focus:outline-none focus:ring-2 focus:ring-[oklch(0.60_0.12_40/30%)] transition-all text-sm"
              />
            </form>
          </div>

          <div className="flex flex-col lg:flex-row gap-12">
            {/* Sidebar Filters */}
            <aside className="w-full lg:w-64 shrink-0">
              <div className="sticky top-28 space-y-8">
                <div>
                  <h2 className="text-[10px] tracking-[0.22em] uppercase font-bold text-[oklch(0.40_0.02_65)] mb-4">
                    Kategori
                  </h2>
                  <div className="flex flex-wrap lg:flex-col gap-2">
                    <Link
                      href={buildProductsHref({ q: query, sort })}
                      className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                        !categorySlug
                          ? "bg-[oklch(0.18_0.015_60)] text-[oklch(0.975_0.012_80)]"
                          : "text-[oklch(0.45_0.02_70)] hover:bg-[oklch(0.90_0.025_75)]"
                      }`}
                    >
                      Semua Produk
                    </Link>
                    {cats.map((c) => (
                      <Link
                        key={c.id}
                        href={buildProductsHref({ category: c.slug, q: query, sort })}
                        className={`flex items-center justify-between px-4 py-2 rounded-full text-sm font-medium transition-all ${
                          categorySlug === c.slug
                            ? "bg-[oklch(0.18_0.015_60)] text-[oklch(0.975_0.012_80)]"
                            : "text-[oklch(0.45_0.02_70)] hover:bg-[oklch(0.90_0.025_75)]"
                        }`}
                      >
                        <span>{c.name}</span>
                        <span className="text-xs opacity-70 ml-2">{c.productCount}</span>
                      </Link>
                    ))}
                  </div>
                </div>

                <div>
                  <h2 className="text-[10px] tracking-[0.22em] uppercase font-bold text-[oklch(0.40_0.02_65)] mb-3">
                    Urutkan
                  </h2>
                  <div className="flex flex-wrap lg:flex-col gap-1.5">
                    {SORT_OPTIONS.map((opt) => (
                      <Link
                        key={opt.value}
                        href={buildProductsHref({
                          category: categorySlug,
                          q: query,
                          sort: opt.value,
                        })}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all ${
                          sort === opt.value
                            ? "bg-[oklch(0.60_0.12_40/15%)] text-[oklch(0.60_0.12_40)] font-semibold"
                            : "text-[oklch(0.45_0.02_70)] hover:bg-[oklch(0.90_0.025_75)]"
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
            <div className="flex-1">
              {catalog.categoryNotFound ? (
                <div className="text-center py-28 px-6 rounded-[2rem] border-2 border-dashed border-[oklch(0.87_0.022_75)] bg-white/40">
                  <h2 className="font-serif text-2xl font-bold text-[oklch(0.18_0.015_60)] mb-2">
                    Kategori tidak ditemukan
                  </h2>
                  <p className="text-sm text-[oklch(0.45_0.02_70)] mb-6">
                    Kategori yang Anda cari belum tersedia atau sudah tidak aktif.
                  </p>
                  <Link
                    href="/products"
                    className="inline-flex items-center px-6 py-2.5 rounded-full bg-[oklch(0.60_0.12_40)] text-[oklch(0.975_0.012_80)] text-sm font-semibold hover:bg-[oklch(0.54_0.13_40)] transition-colors"
                  >
                    Lihat Semua Koleksi
                  </Link>
                </div>
              ) : catalog.items.length > 0 ? (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-8">
                    {catalog.items.map((p, i) => (
                      <MotionDiv
                        key={p.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: Math.min(i, 6) * 0.05 }}
                      >
                        <div className="group">
                          <Link href={`/products/${p.slug}`} className="block">
                            <div className="aspect-[4/5] relative rounded-[2rem] overflow-hidden bg-[oklch(0.90_0.025_75)] mb-5">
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

                          <div className="px-2">
                            <div className="flex items-start justify-between gap-4 mb-1">
                              <Link href={`/products/${p.slug}`}>
                                <h3 className="font-serif text-xl font-bold text-[oklch(0.18_0.015_60)] group-hover:text-[oklch(0.60_0.12_40)] transition-colors">
                                  {p.name}
                                </h3>
                              </Link>
                            </div>
                            <div className="flex items-center justify-between gap-2">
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
                    <div className="mt-14 flex items-center justify-center gap-3">
                      {catalog.page > 1 && (
                        <Link
                          href={buildProductsHref({
                            category: categorySlug,
                            q: query,
                            sort,
                            page: catalog.page - 1,
                          })}
                          className="px-5 py-2 rounded-full border border-[oklch(0.87_0.022_75)] text-sm font-medium text-[oklch(0.28_0.01_60)] hover:bg-[oklch(0.90_0.025_75)] transition-colors"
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
                          className="px-5 py-2 rounded-full border border-[oklch(0.87_0.022_75)] text-sm font-medium text-[oklch(0.28_0.01_60)] hover:bg-[oklch(0.90_0.025_75)] transition-colors"
                        >
                          Berikutnya →
                        </Link>
                      )}
                    </div>
                  )}
                </>
              ) : (
                <div className="text-center py-28 px-6 rounded-[2rem] border-2 border-dashed border-[oklch(0.87_0.022_75)] bg-white/40">
                  <p className="text-[oklch(0.45_0.02_70)] font-medium">
                    Tidak ada produk yang sesuai dengan pencarian Anda.
                  </p>
                  <Link
                    href="/products"
                    className="text-sm font-bold text-[oklch(0.60_0.12_40)] mt-4 inline-block underline underline-offset-4"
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
