import type { Metadata } from "next";
import { AdminSidebar } from "@/components/admin/sidebar";
import { requireAdminPage } from "@/server/auth/session";

export const metadata: Metadata = {
  title: {
    default: "Admin Panel",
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

  return (
    <div className="flex min-h-screen bg-[oklch(0.975_0.012_80)]">
      <AdminSidebar username={session.username} />
      <main className="flex-1 p-6 lg:p-8 overflow-auto">{children}</main>
    </div>
  );
}
