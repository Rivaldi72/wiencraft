"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import { Menu, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { whatsappUrl } from "@/lib/constants";

const navLinks = [
  { href: "/products", label: "Katalog" },
  { href: "/about", label: "Tentang" },
  { href: "/blog", label: "Blog" },
  { href: "/contact", label: "Kontak" },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 pt-[env(safe-area-inset-top)] ${
          scrolled
            ? "bg-[oklch(0.975_0.012_80/92%)] backdrop-blur-xl shadow-sm shadow-[oklch(0.855_0.030_72/20%)] border-b border-[oklch(0.87_0.022_75)]"
            : "bg-transparent"
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 h-[72px] flex items-center justify-between gap-3 py-3">

          {/* Logo */}
          <Link href="/" className="group flex items-center gap-2.5 min-w-0" aria-label="WienCraft Home">
            {/* Monogram mark */}
            <div className="relative w-9 h-9 rounded-full border border-[oklch(0.60_0.12_40)] flex items-center justify-center overflow-hidden bg-[oklch(0.60_0.12_40/8%)] group-hover:bg-[oklch(0.60_0.12_40/15%)] transition-colors duration-300 shrink-0">
              <span className="font-serif text-[oklch(0.60_0.12_40)] text-sm font-bold leading-none tracking-tighter select-none">W</span>
            </div>
            <div className="flex flex-col leading-none min-w-0">
              <span className="font-serif text-[oklch(0.18_0.015_60)] text-lg font-bold tracking-tight leading-tight truncate">
                Wien<span className="text-[oklch(0.60_0.12_40)]">Craft</span>
              </span>
              <span className="text-[8px] tracking-[0.2em] uppercase text-[oklch(0.50_0.02_70)] leading-tight font-sans font-medium mt-0.5 truncate">
                Handmade Premium
              </span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-8" aria-label="Navigasi utama">
            {navLinks.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="link-underline text-sm font-medium text-[oklch(0.40_0.02_65)] hover:text-[oklch(0.18_0.015_60)] transition-colors duration-200 min-h-10 inline-flex items-center"
              >
                {l.label}
              </Link>
            ))}
          </nav>

          {/* Desktop CTA */}
          <div className="hidden md:flex items-center gap-3 shrink-0">
            <a
              href={whatsappUrl()}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center min-h-10 text-sm font-semibold px-5 py-2 rounded-full bg-[oklch(0.60_0.12_40)] text-[oklch(0.975_0.012_80)] hover:bg-[oklch(0.54_0.13_40)] transition-colors duration-200"
            >
              Pesan Custom
            </a>
          </div>

          {/* Mobile hamburger */}
          <button
            type="button"
            className="md:hidden min-h-11 min-w-11 inline-flex items-center justify-center rounded-full hover:bg-[oklch(0.855_0.030_72/50%)] transition-colors shrink-0"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Tutup menu navigasi" : "Buka menu navigasi"}
            aria-expanded={open}
            aria-controls="mobile-nav-drawer"
          >
            {open ? <X className="w-5 h-5 text-[oklch(0.28_0.01_60)]" /> : <Menu className="w-5 h-5 text-[oklch(0.28_0.01_60)]" />}
          </button>
        </div>
      </header>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {open && (
          <>
            {/* Backdrop */}
            <motion.div
              key="backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-40 bg-[oklch(0.18_0.015_60/30%)] backdrop-blur-sm md:hidden"
              onClick={() => setOpen(false)}
              aria-hidden="true"
            />
            {/* Drawer */}
            <motion.div
              id="mobile-nav-drawer"
              role="dialog"
              aria-modal="true"
              aria-label="Menu navigasi"
              key="drawer"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="fixed top-0 right-0 bottom-0 z-50 w-[min(85vw,18rem)] max-h-dvh overflow-y-auto bg-[oklch(0.975_0.012_80)] shadow-2xl flex flex-col px-6 pt-5 pb-[max(2rem,env(safe-area-inset-bottom))] md:hidden overscroll-contain"
            >
              <div className="flex items-center justify-between pb-5 border-b border-[oklch(0.87_0.022_75)]">
                <span className="font-serif text-lg font-bold text-[oklch(0.18_0.015_60)]">
                  Wien<span className="text-[oklch(0.60_0.12_40)]">Craft</span>
                </span>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Tutup menu"
                  className="min-h-11 min-w-11 inline-flex items-center justify-center rounded-full hover:bg-[oklch(0.90_0.025_75)] transition-colors"
                >
                  <X className="w-5 h-5 text-[oklch(0.28_0.01_60)]" />
                </button>
              </div>

              <nav className="flex flex-col gap-2 py-6" aria-label="Menu mobile">
                <Link
                  href="/"
                  onClick={() => setOpen(false)}
                  className="min-h-11 flex items-center text-xs tracking-[0.25em] uppercase text-[oklch(0.50_0.02_70)] font-medium hover:text-[oklch(0.60_0.12_40)] transition-colors"
                >
                  Beranda
                </Link>
                {navLinks.map((l) => (
                  <Link
                    key={l.href}
                    href={l.href}
                    onClick={() => setOpen(false)}
                    className="min-h-12 flex items-center font-serif text-2xl text-[oklch(0.22_0.015_60)] hover:text-[oklch(0.60_0.12_40)] transition-colors"
                  >
                    {l.label}
                  </Link>
                ))}
              </nav>
              <div className="mt-auto pt-6 border-t border-[oklch(0.87_0.022_75)]">
                <a
                  href={whatsappUrl()}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => setOpen(false)}
                  className="flex items-center justify-center w-full min-h-12 text-center text-sm font-semibold py-3 px-4 rounded-full bg-[oklch(0.60_0.12_40)] text-[oklch(0.975_0.012_80)] hover:bg-[oklch(0.54_0.13_40)] transition-colors"
                >
                  Pesan Custom via WhatsApp
                </a>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Spacer so content doesn't go under fixed navbar */}
      <div className="h-[72px]" aria-hidden="true" />
    </>
  );
}
