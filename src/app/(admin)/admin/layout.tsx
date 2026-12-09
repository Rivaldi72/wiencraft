import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/admin-shell";
import { requireAdminPage } from "@/server/auth/session";

export const metadata: Metadata = {
  title: {
    default: "Pengelola Toko",
    template: "%s | WienCraft Admin",
  },
  robots: {
    index: false,
    follow: false,
  },
};

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await requireAdminPage();

  return <AdminShell username={session.username}>{children}</AdminShell>;
}
