"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function PublicError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-[65dvh] bg-[oklch(0.975_0.012_80)] flex items-center justify-center px-4 sm:px-6 py-16 sm:py-24">
      <div className="max-w-md w-full text-center space-y-5">
        <p className="text-[11px] tracking-[0.22em] uppercase font-semibold text-[oklch(0.60_0.12_40)]">
          Gangguan Sementara
        </p>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[oklch(0.18_0.015_60)]">
          Maaf, halaman gagal dimuat
        </h1>
        <p className="text-sm text-[oklch(0.45_0.02_70)] leading-relaxed">
          Terjadi kendala saat mengambil data. Silakan coba muat ulang atau kembali ke beranda.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Button
            onClick={reset}
            className="w-full sm:w-auto min-h-11 rounded-full px-6 bg-[oklch(0.60_0.12_40)] hover:bg-[oklch(0.54_0.13_40)] text-[oklch(0.975_0.012_80)]"
          >
            Coba Lagi
          </Button>
          <Link
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center min-h-11 px-6 py-2 rounded-full border border-[oklch(0.87_0.022_75)] text-sm font-medium text-[oklch(0.28_0.01_60)] hover:bg-[oklch(0.90_0.025_75)] transition-colors"
          >
            Ke Beranda
          </Link>
        </div>
      </div>
    </div>
  );
}
