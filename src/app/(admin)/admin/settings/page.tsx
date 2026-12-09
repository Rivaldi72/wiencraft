import type { Metadata } from "next";
import { ShieldCheck, UserCheck } from "lucide-react";
import { PasswordForm } from "@/components/admin/password-form";
import { requireAdminPage } from "@/server/auth/session";

export const metadata: Metadata = { title: "Akun & Keamanan" };
export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const session = await requireAdminPage();

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[oklch(0.18_0.015_60)]">
          Akun &amp; Keamanan
        </h1>
        <p className="text-sm text-[oklch(0.45_0.02_70)] mt-1">
          Informasi akun pengelola dan pengaturan kata sandi admin.
        </p>
      </div>

      {/* Account info card */}
      <div className="bg-white rounded-3xl border border-[oklch(0.87_0.022_75)] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[oklch(0.60_0.12_40/12%)] flex items-center justify-center shrink-0">
            <UserCheck className="w-5 h-5 text-[oklch(0.60_0.12_40)]" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs text-[oklch(0.50_0.02_70)]">Username Aktif</p>
            <p className="font-serif text-xl font-bold text-[oklch(0.18_0.015_60)] truncate">
              {session.username}
            </p>
          </div>
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 uppercase tracking-wider shrink-0">
            {session.role}
          </span>
        </div>
      </div>

      {/* Change Password card */}
      <div className="bg-white rounded-3xl border border-[oklch(0.87_0.022_75)] p-5 sm:p-6 space-y-5">
        <div className="flex items-center gap-3 pb-4 border-b border-[oklch(0.93_0.018_75)]">
          <div className="w-10 h-10 rounded-xl bg-[oklch(0.95_0.020_80)] flex items-center justify-center">
            <ShieldCheck className="w-5 h-5 text-[oklch(0.60_0.12_40)]" />
          </div>
          <div>
            <h2 className="font-serif text-xl font-bold text-[oklch(0.18_0.015_60)]">
              Ubah Password Admin
            </h2>
            <p className="text-xs text-[oklch(0.50_0.02_70)]">
              Gunakan minimal 8 karakter yang mudah diingat namun aman.
            </p>
          </div>
        </div>

        <PasswordForm />
      </div>
    </div>
  );
}
