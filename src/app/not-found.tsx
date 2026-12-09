import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[oklch(0.975_0.012_80)] flex items-center justify-center px-6 py-24">
      <div className="max-w-md text-center space-y-5">
        <p className="text-[11px] tracking-[0.22em] uppercase font-semibold text-[oklch(0.60_0.12_40)]">
          404 · Tidak Ditemukan
        </p>
        <h1 className="font-serif text-4xl font-bold text-[oklch(0.18_0.015_60)]">
          Halaman tidak ditemukan
        </h1>
        <p className="text-sm text-[oklch(0.45_0.02_70)] leading-relaxed">
          Halaman yang Anda cari mungkin sudah dipindahkan atau tidak lagi tersedia.
        </p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <Link
            href="/"
            className="px-6 py-2.5 rounded-full bg-[oklch(0.18_0.015_60)] text-[oklch(0.975_0.012_80)] text-sm font-semibold hover:bg-[oklch(0.28_0.01_60)] transition-colors"
          >
            Kembali ke Beranda
          </Link>
          <Link
            href="/products"
            className="px-6 py-2.5 rounded-full border border-[oklch(0.87_0.022_75)] text-sm font-medium text-[oklch(0.28_0.01_60)] hover:bg-[oklch(0.90_0.025_75)] transition-colors"
          >
            Lihat Katalog
          </Link>
        </div>
      </div>
    </div>
  );
}
