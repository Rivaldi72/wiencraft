"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { loginAction } from "@/server/actions/auth.actions";

export function AdminLoginForm() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);

    const res = await loginAction({ username, password });
    setLoading(false);

    if (res.ok) {
      toast.success("Login berhasil");
      router.push("/admin/dashboard");
      router.refresh();
    } else {
      setErrorMsg(res.error);
      toast.error(res.error);
    }
  }

  return (
    <div className="min-h-dvh flex items-center justify-center bg-[oklch(0.975_0.012_80)] px-4 py-8">
      <div className="w-full max-w-sm rounded-3xl border border-[oklch(0.87_0.022_75)] bg-white p-6 sm:p-8 shadow-sm">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 w-11 h-11 rounded-full border border-[oklch(0.60_0.12_40)] bg-[oklch(0.60_0.12_40/10%)] flex items-center justify-center">
            <span className="font-serif text-lg font-bold text-[oklch(0.60_0.12_40)]">W</span>
          </div>
          <h1 className="font-serif text-2xl font-bold text-[oklch(0.18_0.015_60)]">
            Masuk Admin WienCraft
          </h1>
          <p className="text-xs text-[oklch(0.50_0.02_70)] mt-1">
            Kelola produk, kategori, dan artikel toko
          </p>
        </div>

        <form onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="username">Username</Label>
            <Input
              id="username"
              autoComplete="username"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="h-11"
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-11"
              required
            />
          </div>

          {errorMsg && (
            <p role="alert" className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {errorMsg}
            </p>
          )}

          <Button
            type="submit"
            className="w-full min-h-11 h-11 rounded-full bg-[oklch(0.60_0.12_40)] hover:bg-[oklch(0.54_0.13_40)] text-[oklch(0.975_0.012_80)] font-semibold"
            disabled={loading}
          >
            {loading ? "Memproses..." : "Masuk"}
          </Button>
        </form>
      </div>
    </div>
  );
}
