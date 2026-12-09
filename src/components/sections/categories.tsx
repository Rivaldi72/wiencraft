import Link from "next/link";
import Image from "next/image";
import { MotionDiv } from "@/components/motion-wrapper";
import type { CategoryWithCount } from "@/server/repositories/categories.repo";

interface CategoriesProps {
  categories: CategoryWithCount[];
}

function getBentoSpan(index: number, total: number): string {
  if (total < 5) {
    return "lg:col-span-1 lg:row-span-1";
  }
  if (index === 0) {
    return "lg:col-span-2 lg:row-span-2";
  }
  if (index <= 4) {
    return "lg:col-span-1 lg:row-span-1";
  }

  const remaining = total - 5;
  if (remaining === 1) {
    return "lg:col-span-4 lg:row-span-1";
  }
  if (remaining === 2) {
    return "lg:col-span-2 lg:row-span-1";
  }
  if (remaining === 3 && index === 5) {
    return "lg:col-span-2 lg:row-span-1";
  }
  return "lg:col-span-1 lg:row-span-1";
}

export function Categories({ categories }: CategoriesProps) {
  return (
    <section className="py-14 sm:py-20 lg:py-24 bg-[oklch(0.95_0.020_80)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-8 sm:mb-12">
          <div>
            <div className="inline-flex items-center gap-2 mb-3">
              <span className="w-6 h-px bg-[oklch(0.60_0.12_40)]" />
              <span className="text-[11px] tracking-[0.22em] uppercase font-medium text-[oklch(0.60_0.12_40)]">
                Koleksi
              </span>
            </div>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[oklch(0.18_0.015_60)] leading-tight">
              Kategori <span className="italic text-[oklch(0.60_0.12_40)]">Produk</span>
            </h2>
          </div>
          <p className="text-sm text-[oklch(0.50_0.02_70)] max-w-xs md:text-right">
            Jelajahi koleksi rajutan kami dari aksesoris hingga tas premium.
          </p>
        </div>

        {/* Responsive bento grid */}
        {categories.length > 0 ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:auto-rows-[220px]">
            {categories.map((cat, i) => (
              <MotionDiv
                key={cat.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: Math.min(i, 6) * 0.07 }}
                className={`${getBentoSpan(i, categories.length)} group relative rounded-[1.25rem] sm:rounded-[1.5rem] overflow-hidden cursor-pointer bg-[oklch(0.975_0.012_80)] min-w-0`}
              >
                <Link
                  href={`/products?category=${cat.slug}`}
                  className="block h-full w-full aspect-square sm:aspect-[4/3] lg:aspect-auto min-h-[172px]"
                >
                  <div className="relative w-full h-full flex items-center justify-center">
                    <Image
                      src={cat.image || "/placeholder-craft.svg"}
                      alt={cat.name}
                      fill
                      className="object-cover transition-transform duration-700 group-hover:scale-110"
                      sizes="(max-width:768px) 50vw, 25vw"
                    />

                    <div className="absolute inset-0 bg-black/15 group-hover:bg-black/25 transition-colors duration-500" />
                    <div className="absolute inset-x-0 bottom-0 h-28 sm:h-32 bg-gradient-to-t from-[oklch(0.18_0.015_60/75%)] via-[oklch(0.18_0.015_60/25%)] to-transparent pointer-events-none" />

                    {cat.badgeLabel && (
                      <div className="absolute top-2.5 left-2.5 sm:top-3 sm:left-3 max-w-[calc(100%-1.25rem)] truncate px-2.5 py-1 rounded-full text-[9px] tracking-widest uppercase font-bold bg-[oklch(0.60_0.12_40)] text-[oklch(0.975_0.012_80)] shadow-sm pointer-events-none">
                        {cat.badgeLabel}
                      </div>
                    )}

                    <div className="absolute bottom-0 left-0 right-0 px-3.5 pb-3.5 sm:px-6 sm:pb-6 pointer-events-none min-w-0">
                      <h3 className="font-serif text-[oklch(0.975_0.012_80)] font-bold text-base sm:text-xl lg:text-2xl leading-tight break-words transition-colors duration-200">
                        {cat.name}
                      </h3>
                      <div className="flex items-center gap-1 mt-1 sm:mt-2 opacity-100 lg:opacity-0 lg:group-hover:opacity-100 translate-y-0 lg:-translate-y-1 lg:group-hover:translate-y-0 transition-all duration-300">
                        <span className="text-[10px] sm:text-[11px] text-[oklch(0.90_0.025_75)] font-semibold tracking-wider uppercase truncate">
                          Lihat koleksi ({cat.productCount})
                        </span>
                        <span className="text-[oklch(0.90_0.025_75)] text-xs shrink-0">→</span>
                      </div>
                    </div>
                  </div>
                </Link>
              </MotionDiv>
            ))}
          </div>
        ) : (
          <div className="rounded-[1.5rem] border border-dashed border-[oklch(0.87_0.022_75)] p-12 text-center text-sm text-[oklch(0.50_0.02_70)]">
            Koleksi kategori sedang disiapkan.
          </div>
        )}
      </div>
    </section>
  );
}
