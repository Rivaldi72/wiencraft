import type { Metadata } from "next";
import { getSetting } from "@/server/repositories/settings.repo";

export const metadata: Metadata = {
  title: "Tentang WienCraft",
  description:
    "Cerita di balik WienCraft, brand kerajinan rajut handmade premium yang fokus pada kualitas, custom order, dan hadiah berkesan.",
  alternates: {
    canonical: "/about",
  },
};

export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const aboutText = await getSetting("about_text");

  return (
    <div className="min-h-dvh bg-[oklch(0.975_0.012_80)]">
      <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-10 py-12 sm:py-20">
        <div className="text-center mb-8 sm:mb-10">
          <div className="inline-flex items-center gap-2 mb-3">
            <span className="w-6 h-px bg-[oklch(0.60_0.12_40)]" />
            <span className="text-[11px] tracking-[0.22em] uppercase font-medium text-[oklch(0.60_0.12_40)]">
              Cerita Kami
            </span>
            <span className="w-6 h-px bg-[oklch(0.60_0.12_40)]" />
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-[oklch(0.18_0.015_60)]">
            Tentang <span className="italic text-[oklch(0.60_0.12_40)]">WienCraft</span>
          </h1>
        </div>

        <div className="prose prose-stone mx-auto">
          <p className="text-base sm:text-lg leading-relaxed text-[oklch(0.32_0.02_65)] text-center break-words">
            {aboutText ||
              "WienCraft adalah UMKM kerajinan tangan rajut yang fokus pada kualitas premium dan desain aesthetic. Setiap produk dibuat dengan teliti menggunakan benang berkualitas tinggi."}
          </p>

          <div className="mt-10 sm:mt-12 grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 text-center">
            <div className="p-6 bg-[oklch(0.95_0.020_80)] border border-[oklch(0.87_0.022_75)] rounded-[1.5rem]">
              <div className="text-3xl font-serif font-bold text-[oklch(0.60_0.12_40)]">100%</div>
              <div className="text-sm text-[oklch(0.45_0.02_70)] mt-1">Handmade</div>
            </div>
            <div className="p-6 bg-[oklch(0.95_0.020_80)] border border-[oklch(0.87_0.022_75)] rounded-[1.5rem]">
              <div className="text-3xl font-serif font-bold text-[oklch(0.60_0.12_40)]">500+</div>
              <div className="text-sm text-[oklch(0.45_0.02_70)] mt-1">Produk Dibuat</div>
            </div>
            <div className="p-6 bg-[oklch(0.95_0.020_80)] border border-[oklch(0.87_0.022_75)] rounded-[1.5rem]">
              <div className="text-3xl font-serif font-bold text-[oklch(0.60_0.12_40)]">200+</div>
              <div className="text-sm text-[oklch(0.45_0.02_70)] mt-1">Pelanggan Puas</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
