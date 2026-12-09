import Link from "next/link";
import Image from "next/image";
import { MotionDiv } from "@/components/motion-wrapper";
import { formatRupiah } from "@/lib/format";
import type { ProductWithCategory } from "@/server/repositories/products.repo";

interface FeaturedProductsProps {
  products: ProductWithCategory[];
}

export function FeaturedProducts({ products }: FeaturedProductsProps) {
  return (
    <section className="py-14 sm:py-20 lg:py-24 bg-[oklch(0.975_0.012_80)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-8 sm:mb-14">
          <div>
            <div className="inline-flex items-center gap-2 mb-3">
              <span className="w-6 h-px bg-[oklch(0.60_0.12_40)]" />
              <span className="text-[11px] tracking-[0.22em] uppercase font-medium text-[oklch(0.60_0.12_40)]">
                Unggulan
              </span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[oklch(0.18_0.015_60)] leading-tight">
              Produk <span className="italic text-[oklch(0.60_0.12_40)]">Pilihan</span>
            </h2>
          </div>
          <Link
            href="/products"
            className="hidden md:inline-flex items-center min-h-10 link-underline text-sm font-medium text-[oklch(0.40_0.02_65)] hover:text-[oklch(0.60_0.12_40)] transition-colors self-start md:self-end"
          >
            Lihat Semua Produk →
          </Link>
        </div>

        {/* Asymmetric grid */}
        {products.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-5">
            {products.map((p, i) => {
              const isHero = i === 0;
              const colSpan = isHero
                ? "md:col-span-7"
                : i === 1
                  ? "md:col-span-5"
                  : "md:col-span-6";
              const aspect = isHero
                ? "aspect-[4/3] md:aspect-[16/11]"
                : i === 1
                  ? "aspect-[4/3] md:aspect-[4/5]"
                  : "aspect-[4/3]";

              return (
                <MotionDiv
                  key={p.id}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: i * 0.1 }}
                  className={`${colSpan} min-w-0`}
                >
                  <Link href={`/products/${p.slug}`} className="group block">
                    <div
                      className={`${aspect} relative rounded-[1.5rem] overflow-hidden bg-[oklch(0.90_0.025_75)] mb-3.5 sm:mb-4`}
                    >
                      <Image
                        src={p.images?.[0] || "/placeholder-craft.svg"}
                        alt={p.name}
                        fill
                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                        sizes="(max-width:768px) 90vw, 45vw"
                      />
                      <div className="absolute inset-0 bg-[oklch(0.18_0.015_60/0%)] group-hover:bg-[oklch(0.18_0.015_60/8%)] transition-colors duration-400 pointer-events-none" />

                      <div className="absolute top-3.5 right-3.5 sm:top-4 sm:right-4 pointer-events-none">
                        <span className="inline-flex items-center px-3 py-1.5 rounded-full text-[10px] tracking-widest uppercase font-bold bg-[oklch(0.975_0.012_80/88%)] text-[oklch(0.60_0.12_40)] backdrop-blur-sm shadow-sm">
                          {p.featured ? "Unggulan ✦" : p.categoryName || "Handmade"}
                        </span>
                      </div>

                      {p.material && (
                        <div className="absolute bottom-3.5 left-3.5 sm:bottom-4 sm:left-4 max-w-[calc(100%-2rem)]">
                          <span className="inline-flex items-center px-3 py-1 rounded-full text-[9px] tracking-widest uppercase font-medium bg-[oklch(0.18_0.015_60/50%)] text-[oklch(0.90_0.025_75)] backdrop-blur-sm truncate max-w-full">
                            {p.material}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="flex items-start justify-between gap-2 px-1">
                      <div className="min-w-0">
                        <h3
                          className={`font-serif font-bold text-[oklch(0.18_0.015_60)] group-hover:text-[oklch(0.60_0.12_40)] transition-colors duration-200 break-words ${isHero ? "text-lg sm:text-xl" : "text-base sm:text-lg"}`}
                        >
                          {p.name}
                        </h3>
                        <p className="text-xs sm:text-sm font-medium text-[oklch(0.60_0.12_40)] mt-0.5">
                          {formatRupiah(p.price)}
                          {p.categoryName ? (
                            <span className="text-[oklch(0.55_0.02_70)] font-normal">
                              {" · "}
                              {p.categoryName}
                            </span>
                          ) : null}
                        </p>
                      </div>
                      <span className="opacity-100 md:opacity-0 md:group-hover:opacity-100 translate-x-0 md:translate-x-1 md:group-hover:translate-x-0 transition-all duration-200 text-[oklch(0.60_0.12_40)] text-lg mt-0.5 shrink-0">
                        →
                      </span>
                    </div>
                  </Link>
                </MotionDiv>
              );
            })}
          </div>
        ) : (
          <div className="rounded-[1.5rem] border border-dashed border-[oklch(0.87_0.022_75)] p-12 text-center text-sm text-[oklch(0.50_0.02_70)]">
            Belum ada produk unggulan yang dipublikasikan.
          </div>
        )}

        {/* Mobile see all */}
        <div className="mt-8 text-center md:hidden">
          <Link
            href="/products"
            className="inline-flex items-center justify-center min-h-11 px-6 rounded-full border border-[oklch(0.87_0.022_75)] text-sm font-semibold text-[oklch(0.60_0.12_40)] hover:bg-[oklch(0.95_0.020_80)] transition-colors"
          >
            Lihat Semua Produk →
          </Link>
        </div>
      </div>
    </section>
  );
}
