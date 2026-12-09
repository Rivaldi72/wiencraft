import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  FileText,
  FolderPlus,
  Plus,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatRupiah } from "@/lib/format";
import {
  getDashboardStats,
  listRecentAdminProducts,
} from "@/server/repositories/products.repo";

export const metadata: Metadata = { title: "Beranda" };
export const dynamic = "force-dynamic";

const STATUS_BADGE: Record<string, { label: string; className: string }> = {
  published: {
    label: "Tayang",
    className: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  draft: {
    label: "Draft",
    className: "bg-amber-50 text-amber-800 border-amber-200",
  },
  archived: {
    label: "Arsip",
    className: "bg-stone-100 text-stone-600 border-stone-200",
  },
};

export default async function DashboardPage() {
  const [stats, recentProducts] = await Promise.all([
    getDashboardStats(),
    listRecentAdminProducts(5),
  ]);

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Greeting header */}
      <div>
        <p className="text-[11px] uppercase tracking-[0.2em] font-semibold text-[oklch(0.60_0.12_40)]">
          Ringkasan Toko
        </p>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[oklch(0.18_0.015_60)] mt-1">
          Selamat Datang di WienCraft
        </h1>
        <p className="text-sm text-[oklch(0.45_0.02_70)] mt-1">
          Kelola produk, kategori, foto, dan artikel toko dengan mudah.
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <Card className="bg-white border border-[oklch(0.87_0.022_75)] ring-0 rounded-2xl shadow-xs py-3 sm:py-4">
          <CardHeader className="px-4 sm:px-6 pb-1">
            <CardTitle className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-[oklch(0.50_0.02_70)]">
              Produk Tayang
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 sm:px-6">
            <div className="font-serif text-2xl sm:text-3xl font-bold text-[oklch(0.18_0.015_60)]">
              {stats.publishedProducts}
            </div>
            <p className="text-xs text-[oklch(0.50_0.02_70)] mt-1">
              {stats.draftProducts} masih draft
            </p>
          </CardContent>
        </Card>

        <Card className="bg-white border border-[oklch(0.87_0.022_75)] ring-0 rounded-2xl shadow-xs py-3 sm:py-4">
          <CardHeader className="px-4 sm:px-6 pb-1">
            <CardTitle className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-[oklch(0.50_0.02_70)]">
              Produk Unggulan
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 sm:px-6">
            <div className="font-serif text-2xl sm:text-3xl font-bold text-[oklch(0.60_0.12_40)]">
              {stats.featuredProducts}
            </div>
            <p className="text-xs text-[oklch(0.50_0.02_70)] mt-1">
              Tampil di halaman depan
            </p>
          </CardContent>
        </Card>

        <Card className="bg-white border border-[oklch(0.87_0.022_75)] ring-0 rounded-2xl shadow-xs py-3 sm:py-4">
          <CardHeader className="px-4 sm:px-6 pb-1">
            <CardTitle className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-[oklch(0.50_0.02_70)]">
              Kategori Aktif
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 sm:px-6">
            <div className="font-serif text-2xl sm:text-3xl font-bold text-[oklch(0.18_0.015_60)]">
              {stats.activeCategories}
            </div>
            <p className="text-xs text-[oklch(0.50_0.02_70)] mt-1">
              Dari {stats.totalCategories} kategori
            </p>
          </CardContent>
        </Card>

        <Card className="bg-white border border-[oklch(0.87_0.022_75)] ring-0 rounded-2xl shadow-xs py-3 sm:py-4">
          <CardHeader className="px-4 sm:px-6 pb-1">
            <CardTitle className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-[oklch(0.50_0.02_70)]">
              Artikel Tayang
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 sm:px-6">
            <div className="font-serif text-2xl sm:text-3xl font-bold text-[oklch(0.18_0.015_60)]">
              {stats.publishedBlogs}
            </div>
            <p className="text-xs text-[oklch(0.50_0.02_70)] mt-1">
              {stats.draftBlogs} masih draft
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="font-serif text-xl font-bold text-[oklch(0.18_0.015_60)] mb-3">
          Aksi Cepat
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Link
            href="/admin/products?new=1"
            className="flex items-center justify-between gap-3 px-5 py-3.5 sm:py-4 min-h-12 rounded-2xl bg-[oklch(0.60_0.12_40)] hover:bg-[oklch(0.54_0.13_40)] text-[oklch(0.975_0.012_80)] font-semibold text-sm shadow-sm transition-colors"
          >
            <span className="flex items-center gap-2.5">
              <Plus className="w-5 h-5 shrink-0" />
              + Tambah Produk Baru
            </span>
            <ShoppingBag className="w-4 h-4 opacity-80 shrink-0" />
          </Link>

          <Link
            href="/admin/categories?new=1"
            className="flex items-center justify-between gap-3 px-5 py-3.5 sm:py-4 min-h-12 rounded-2xl bg-white hover:bg-[oklch(0.95_0.020_80)] text-[oklch(0.18_0.015_60)] border border-[oklch(0.87_0.022_75)] font-semibold text-sm transition-colors"
          >
            <span className="flex items-center gap-2.5">
              <FolderPlus className="w-5 h-5 text-[oklch(0.60_0.12_40)] shrink-0" />
              + Tambah Kategori
            </span>
            <ArrowRight className="w-4 h-4 text-[oklch(0.50_0.02_70)] shrink-0" />
          </Link>

          <Link
            href="/admin/blogs?new=1"
            className="flex items-center justify-between gap-3 px-5 py-3.5 sm:py-4 min-h-12 rounded-2xl bg-white hover:bg-[oklch(0.95_0.020_80)] text-[oklch(0.18_0.015_60)] border border-[oklch(0.87_0.022_75)] font-semibold text-sm transition-colors"
          >
            <span className="flex items-center gap-2.5">
              <FileText className="w-5 h-5 text-[oklch(0.60_0.12_40)] shrink-0" />
              Tulis Blog
            </span>
            <ArrowRight className="w-4 h-4 text-[oklch(0.50_0.02_70)] shrink-0" />
          </Link>
        </div>
      </div>

      {/* Recent Products Preview */}
      <div className="bg-white rounded-3xl border border-[oklch(0.87_0.022_75)] p-4 sm:p-6">
        <div className="flex items-center justify-between gap-3 mb-4 sm:mb-5">
          <div className="min-w-0">
            <h2 className="font-serif text-xl font-bold text-[oklch(0.18_0.015_60)]">
              Produk Terbaru
            </h2>
            <p className="text-xs text-[oklch(0.50_0.02_70)] mt-0.5">
              5 produk yang terakhir diperbarui
            </p>
          </div>
          <Link
            href="/admin/products"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[oklch(0.60_0.12_40)] hover:underline min-h-11 px-2 shrink-0"
          >
            Kelola Semua <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {recentProducts.length > 0 ? (
          <div className="divide-y divide-[oklch(0.90_0.020_75)]">
            {recentProducts.map((product) => {
              const badge = STATUS_BADGE[product.status] ?? STATUS_BADGE.draft;
              return (
                <Link
                  key={product.id}
                  href="/admin/products"
                  className="flex items-start sm:items-center gap-3 sm:gap-4 py-3.5 first:pt-1 last:pb-1 hover:bg-[oklch(0.975_0.012_80)] -mx-2 px-2 rounded-xl transition-colors"
                >
                  <div className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-xl overflow-hidden bg-[oklch(0.90_0.025_75)] shrink-0 border border-[oklch(0.87_0.022_75)]">
                    <Image
                      src={product.images?.[0] || "/placeholder-craft.svg"}
                      alt={product.name}
                      fill
                      className="object-cover"
                      sizes="56px"
                    />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-semibold text-sm text-[oklch(0.18_0.015_60)] line-clamp-2 sm:truncate">
                        {product.name}
                      </p>
                      <span
                        className={`sm:hidden shrink-0 text-[10px] font-semibold px-2 py-0.5 rounded-full border ${badge.className}`}
                      >
                        {badge.label}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-1 flex-wrap">
                      {product.featured && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                          <Sparkles className="w-3 h-3" /> Unggulan
                        </span>
                      )}
                      {product.categoryName && (
                        <span className="text-[11px] px-2 py-0.5 rounded-full bg-[oklch(0.95_0.020_80)] text-[oklch(0.40_0.02_65)] font-medium">
                          {product.categoryName}
                        </span>
                      )}
                      <span className="text-xs font-semibold text-[oklch(0.60_0.12_40)]">
                        {formatRupiah(product.price)}
                      </span>
                    </div>
                  </div>

                  <span
                    className={`hidden sm:inline-flex shrink-0 text-[11px] font-semibold px-2.5 py-1 rounded-full border ${badge.className}`}
                  >
                    {badge.label}
                  </span>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-10 text-sm text-[oklch(0.50_0.02_70)]">
            Belum ada produk. Klik &ldquo;+ Tambah Produk Baru&rdquo; untuk mulai mengisi katalog.
          </div>
        )}
      </div>
    </div>
  );
}
