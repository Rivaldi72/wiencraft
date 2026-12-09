import type { Metadata } from "next";
import { MapPin, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { INSTAGRAM, whatsappUrl } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Kontak",
  description:
    "Hubungi WienCraft via WhatsApp dan Instagram untuk konsultasi, custom order, dan pertanyaan produk rajut handmade premium.",
  alternates: {
    canonical: "/contact",
  },
};

export default function ContactPage() {
  return (
    <div className="min-h-dvh bg-[oklch(0.975_0.012_80)]">
      <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-10 py-12 sm:py-20 text-center">
        <div className="inline-flex items-center gap-2 mb-3">
          <span className="w-6 h-px bg-[oklch(0.60_0.12_40)]" />
          <span className="text-[11px] tracking-[0.22em] uppercase font-medium text-[oklch(0.60_0.12_40)]">
            Konsultasi
          </span>
          <span className="w-6 h-px bg-[oklch(0.60_0.12_40)]" />
        </div>
        <h1 className="text-3xl sm:text-4xl font-serif font-bold text-[oklch(0.18_0.015_60)] mb-3 sm:mb-4">
          Hubungi Kami
        </h1>
        <p className="text-sm sm:text-base text-[oklch(0.45_0.02_70)] mb-8 sm:mb-12">
          Punya pertanyaan atau request custom? Chat kami langsung!
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
          <a
            href={whatsappUrl()}
            target="_blank"
            rel="noreferrer"
            className="p-6 bg-white rounded-[1.5rem] border border-[oklch(0.87_0.022_75)] shadow-sm hover:shadow-md transition-shadow group min-w-0"
          >
            <div className="w-12 h-12 mx-auto flex items-center justify-center rounded-full bg-emerald-100 text-emerald-700 mb-4 group-hover:scale-110 transition-transform">
              <MessageCircle className="w-6 h-6" />
            </div>
            <h2 className="font-serif font-semibold text-[oklch(0.18_0.015_60)]">WhatsApp</h2>
            <p className="text-sm text-[oklch(0.50_0.02_70)] mt-1 break-words">Pesan &amp; custom order</p>
          </a>

          <a
            href={`https://instagram.com/${INSTAGRAM}`}
            target="_blank"
            rel="noreferrer"
            className="p-6 bg-white rounded-[1.5rem] border border-[oklch(0.87_0.022_75)] shadow-sm hover:shadow-md transition-shadow group min-w-0"
          >
            <div className="w-12 h-12 mx-auto flex items-center justify-center rounded-full bg-[oklch(0.60_0.12_40/12%)] text-[oklch(0.60_0.12_40)] mb-4 group-hover:scale-110 transition-transform">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
              </svg>
            </div>
            <h2 className="font-serif font-semibold text-[oklch(0.18_0.015_60)]">Instagram</h2>
            <p className="text-sm text-[oklch(0.50_0.02_70)] mt-1 break-words">@{INSTAGRAM}</p>
          </a>

          <div className="p-6 bg-white rounded-[1.5rem] border border-[oklch(0.87_0.022_75)] shadow-sm min-w-0">
            <div className="w-12 h-12 mx-auto flex items-center justify-center rounded-full bg-amber-100 text-amber-700 mb-4">
              <MapPin className="w-6 h-6" />
            </div>
            <h2 className="font-serif font-semibold text-[oklch(0.18_0.015_60)]">Lokasi</h2>
            <p className="text-sm text-[oklch(0.50_0.02_70)] mt-1">Indonesia</p>
          </div>
        </div>

        <div className="mt-10 sm:mt-12">
          <Button
            size="lg"
            render={<a href={whatsappUrl()} target="_blank" rel="noreferrer" />}
            className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white rounded-full px-8 min-h-12 h-12"
          >
            <MessageCircle className="w-4 h-4 mr-2" /> Chat WhatsApp Sekarang
          </Button>
        </div>
      </section>
    </div>
  );
}
