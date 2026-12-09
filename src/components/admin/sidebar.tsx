"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ExternalLink, FileText, LayoutDashboard, LogOut, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { logoutAction } from "@/server/actions/auth.actions";

const links = [
  { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/products", label: "Produk", icon: ShoppingBag },
  { href: "/admin/blogs", label: "Blog", icon: FileText },
];

export function AdminSidebar({ username }: { username?: string }) {
  const pathname = usePathname();

  return (
    <aside className="w-64 bg-stone-900 text-stone-300 flex flex-col shrink-0">
      <div className="p-6 border-b border-stone-800">
        <Link href="/admin/dashboard" className="text-xl font-serif font-bold text-white block">
          WienCraft Admin
        </Link>
        {username && (
          <p className="text-xs text-stone-400 mt-1">Masuk sebagai {username}</p>
        )}
      </div>

      <nav className="flex-1 px-4 py-4 space-y-1">
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
              pathname === l.href
                ? "bg-stone-800 text-white font-medium"
                : "hover:bg-stone-800/70"
            }`}
          >
            <l.icon className="w-4 h-4" />
            {l.label}
          </Link>
        ))}

        <Link
          href="/"
          target="_blank"
          rel="noreferrer"
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-stone-400 hover:bg-stone-800/70 hover:text-white transition-colors mt-4"
        >
          <ExternalLink className="w-4 h-4" />
          Lihat Toko
        </Link>
      </nav>

      <div className="p-4 border-t border-stone-800">
        <form action={logoutAction}>
          <Button
            type="submit"
            variant="ghost"
            className="w-full justify-start text-stone-400 hover:text-white hover:bg-stone-800"
          >
            <LogOut className="w-4 h-4 mr-2" /> Keluar
          </Button>
        </form>
      </div>
    </aside>
  );
}
