"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function AdminError({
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
    <div className="min-h-[50vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full rounded-3xl bg-white border border-[oklch(0.87_0.022_75)] p-8 text-center space-y-4 shadow-sm">
        <p className="text-xs uppercase tracking-widest font-semibold text-[oklch(0.60_0.12_40)]">
          Kendala Sementara
        </p>
        <h1 className="font-serif text-2xl font-bold text-[oklch(0.18_0.015_60)]">
          Halaman gagal dimuat
        </h1>
        <p className="text-sm text-[oklch(0.45_0.02_70)] leading-relaxed">
          Maaf, terjadi gangguan saat mengambil data dari server. Silakan coba muat ulang.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Button
            onClick={reset}
            className="min-h-11 rounded-full px-6 bg-[oklch(0.60_0.12_40)] hover:bg-[oklch(0.54_0.13_40)] text-[oklch(0.975_0.012_80)]"
          >
            Coba Lagi
          </Button>
          <Link
            href="/admin/dashboard"
            className="inline-flex items-center min-h-11 px-5 rounded-full border border-[oklch(0.87_0.022_75)] text-sm font-medium text-[oklch(0.28_0.01_60)] hover:bg-[oklch(0.95_0.020_80)]"
          >
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    </div>
  );
}
