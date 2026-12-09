"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ExternalLink,
  FileText,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldCheck,
  ShoppingBag,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { logoutAction } from "@/server/actions/auth.actions";

const NAV_ITEMS = [
  { href: "/admin/dashboard", label: "Beranda", icon: LayoutDashboard },
  { href: "/admin/products", label: "Katalog Produk", icon: ShoppingBag },
  { href: "/admin/categories", label: "Kategori", icon: FolderKanban },
  { href: "/admin/blogs", label: "Blog", icon: FileText },
  { href: "/admin/settings", label: "Akun & Keamanan", icon: ShieldCheck },
] as const;

interface AdminShellProps {
  username: string;
  children: React.ReactNode;
}

function SidebarNav({
  pathname,
  username,
  onNavigate,
}: {
  pathname: string;
  username: string;
  onNavigate?: () => void;
}) {
  return (
    <div className="flex flex-col h-full bg-[oklch(0.95_0.020_80)] text-[oklch(0.18_0.015_60)]">
      {/* Brand header */}
      <div className="px-5 py-5 pr-14 border-b border-[oklch(0.87_0.022_75)]">
        <Link
          href="/admin/dashboard"
          onClick={onNavigate}
          className="flex items-center gap-3 min-w-0"
        >
          <div className="w-10 h-10 rounded-full border border-[oklch(0.60_0.12_40)] bg-[oklch(0.60_0.12_40/12%)] flex items-center justify-center shrink-0">
            <span className="font-serif text-base font-bold text-[oklch(0.60_0.12_40)]">
              W
            </span>
          </div>
          <div className="min-w-0">
            <p className="font-serif text-lg font-bold leading-tight text-[oklch(0.18_0.015_60)] truncate">
              Wien<span className="text-[oklch(0.60_0.12_40)]">Craft</span>
            </p>
            <p className="text-[11px] font-medium text-[oklch(0.50_0.02_70)] truncate">
              Pengelola Toko
            </p>
          </div>
        </Link>
      </div>

      {/* Navigation links */}
      <nav className="flex-1 px-3 py-4 space-y-1.5 overflow-y-auto" aria-label="Menu Admin">
        {NAV_ITEMS.map((item) => {
          const isActive =
            pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={`flex items-center gap-3 px-4 min-h-11 rounded-xl text-sm font-medium transition-colors ${
                isActive
                  ? "bg-[oklch(0.60_0.12_40)] text-[oklch(0.975_0.012_80)] shadow-sm"
                  : "text-[oklch(0.28_0.01_60)] hover:bg-[oklch(0.90_0.025_75)]"
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}

        <div className="pt-3 mt-3 border-t border-[oklch(0.87_0.022_75)]">
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            onClick={onNavigate}
            className="flex items-center justify-between px-4 min-h-11 rounded-xl text-sm font-medium text-[oklch(0.40_0.02_65)] hover:bg-[oklch(0.90_0.025_75)] hover:text-[oklch(0.18_0.015_60)] transition-colors"
          >
            <span>Lihat Website</span>
            <ExternalLink className="w-4 h-4 shrink-0" />
          </a>
        </div>
      </nav>

      {/* Footer user + logout */}
      <div className="p-4 pb-[max(1rem,env(safe-area-inset-bottom))] border-t border-[oklch(0.87_0.022_75)] space-y-3 bg-[oklch(0.93_0.018_75/60%)]">
        <div className="flex items-center justify-between gap-2 px-2">
          <span className="text-xs text-[oklch(0.50_0.02_70)] shrink-0">Akun aktif</span>
          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-white border border-[oklch(0.87_0.022_75)] text-[oklch(0.18_0.015_60)] truncate max-w-[10rem]">
            {username}
          </span>
        </div>
        <form action={logoutAction}>
          <Button
            type="submit"
            variant="outline"
            className="w-full min-h-11 justify-center rounded-xl border-[oklch(0.87_0.022_75)] bg-white text-[oklch(0.28_0.01_60)] hover:bg-red-50 hover:text-red-700 hover:border-red-200"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Keluar
          </Button>
        </form>
      </div>
    </div>
  );
}

export function AdminShell({ username, children }: AdminShellProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-dvh bg-[oklch(0.975_0.012_80)] flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:sticky lg:top-0 lg:h-dvh border-r border-[oklch(0.87_0.022_75)]">
        <SidebarNav pathname={pathname} username={username} />
      </aside>

      {/* Mobile Header */}
      <header className="lg:hidden sticky top-0 z-40 flex items-center justify-between gap-3 px-4 min-h-14 py-2 pt-[max(0.5rem,env(safe-area-inset-top))] bg-[oklch(0.95_0.020_80/95%)] backdrop-blur-md border-b border-[oklch(0.87_0.022_75)]">
        <div className="flex items-center gap-2.5 min-w-0">
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger
              render={
                <Button
                  variant="outline"
                  size="icon"
                  aria-label="Buka menu navigasi"
                  className="min-h-11 min-w-11 rounded-xl border-[oklch(0.87_0.022_75)] bg-white shrink-0"
                />
              }
            >
              <Menu className="w-5 h-5 text-[oklch(0.18_0.015_60)]" />
            </SheetTrigger>
            <SheetContent side="left" className="p-0 w-[min(85vw,20rem)] sm:max-w-[20rem] max-h-dvh overflow-y-auto border-r border-[oklch(0.87_0.022_75)]">
              <SheetHeader className="sr-only">
                <SheetTitle>Menu Admin WienCraft</SheetTitle>
              </SheetHeader>
              <SidebarNav
                pathname={pathname}
                username={username}
                onNavigate={() => setMobileOpen(false)}
              />
            </SheetContent>
          </Sheet>

          <Link href="/admin/dashboard" className="flex items-center gap-2 min-w-0">
            <span className="font-serif text-lg font-bold text-[oklch(0.18_0.015_60)] truncate">
              Wien<span className="text-[oklch(0.60_0.12_40)]">Craft</span>
            </span>
          </Link>
        </div>

        <a
          href="/"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 px-3.5 min-h-10 rounded-full border border-[oklch(0.87_0.022_75)] bg-white text-xs font-semibold text-[oklch(0.28_0.01_60)] shrink-0"
        >
          <span>Lihat Web</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </header>

      {/* Main content */}
      <main className="flex-1 min-w-0 overflow-x-clip px-4 pt-5 sm:p-6 lg:p-8 pb-[max(2rem,env(safe-area-inset-bottom))]">
        <div className="max-w-6xl mx-auto min-w-0">{children}</div>
      </main>
    </div>
  );
}
