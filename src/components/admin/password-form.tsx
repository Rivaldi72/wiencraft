"use client";

import { useState } from "react";
import { KeyRound } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { changePasswordAction } from "@/server/actions/auth.actions";

export function PasswordForm() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFieldErrors({});
    setFormError(null);

    const res = await changePasswordAction({
      currentPassword,
      newPassword,
      confirmPassword,
    });

    setSaving(false);

    if (res.ok) {
      toast.success(res.message || "Password berhasil diperbarui.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } else {
      if (res.fieldErrors) setFieldErrors(res.fieldErrors);
      setFormError(res.error);
      toast.error(res.error);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="current-password">Password Saat Ini</Label>
        <Input
          id="current-password"
          type="password"
          autoComplete="current-password"
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          className="h-11"
          required
        />
        {fieldErrors.currentPassword && (
          <p className="text-xs text-red-600">{fieldErrors.currentPassword[0]}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="new-password">Password Baru (minimal 8 karakter)</Label>
        <Input
          id="new-password"
          type="password"
          autoComplete="new-password"
          minLength={8}
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          className="h-11"
          required
        />
        {fieldErrors.newPassword && (
          <p className="text-xs text-red-600">{fieldErrors.newPassword[0]}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="confirm-password">Konfirmasi Password Baru</Label>
        <Input
          id="confirm-password"
          type="password"
          autoComplete="new-password"
          minLength={8}
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          className="h-11"
          required
        />
        {fieldErrors.confirmPassword && (
          <p className="text-xs text-red-600">{fieldErrors.confirmPassword[0]}</p>
        )}
      </div>

      {formError && (
        <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5">
          {formError}
        </p>
      )}

      <Button
        type="submit"
        disabled={saving}
        className="w-full sm:w-auto min-h-11 px-6 rounded-full bg-[oklch(0.60_0.12_40)] hover:bg-[oklch(0.54_0.13_40)] text-[oklch(0.975_0.012_80)] font-semibold"
      >
        <KeyRound className="w-4 h-4 mr-2" />
        {saving ? "Menyimpan..." : "Simpan Password Baru"}
      </Button>
    </form>
  );
}
