"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  Eye,
  EyeOff,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { ImageUploader } from "@/components/admin/image-uploader";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { slugify } from "@/lib/format";
import {
  createCategoryAction,
  deleteCategoryAction,
  reorderCategoryAction,
  toggleCategoryActiveAction,
  updateCategoryAction,
} from "@/server/actions/category.actions";
import type { CategoryWithCount } from "@/server/repositories/categories.repo";

interface CategoriesManagerProps {
  initialCategories: CategoryWithCount[];
  autoOpenNew?: boolean;
}

interface CategoryFormState {
  name: string;
  slug: string;
  description: string;
  image: string;
  badgeLabel: string;
  isActive: boolean;
  sortOrder: number;
  seoTitle: string;
  seoDesc: string;
}

function createEmptyForm(nextSortOrder: number): CategoryFormState {
  return {
    name: "",
    slug: "",
    description: "",
    image: "",
    badgeLabel: "",
    isActive: true,
    sortOrder: nextSortOrder,
    seoTitle: "",
    seoDesc: "",
  };
}

export function CategoriesManager({
  initialCategories,
  autoOpenNew = false,
}: CategoriesManagerProps) {
  const router = useRouter();
  const nextSortOrder =
    initialCategories.reduce((max, c) => Math.max(max, c.sortOrder), 0) + 10;

  const [formOpen, setFormOpen] = useState(autoOpenNew);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [slugTouched, setSlugTouched] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [form, setForm] = useState<CategoryFormState>(() =>
    createEmptyForm(nextSortOrder),
  );

  // Safe Delete Dialog state
  const [deleteTarget, setDeleteTarget] = useState<CategoryWithCount | null>(null);
  const [reassignId, setReassignId] = useState<string>("");
  const [deleting, setDeleting] = useState(false);

  const otherCategories = deleteTarget
    ? initialCategories.filter((c) => c.id !== deleteTarget.id)
    : [];

  function openCreate() {
    setEditingId(null);
    setSlugTouched(false);
    setShowAdvanced(false);
    setFieldErrors({});
    setForm(createEmptyForm(nextSortOrder));
    setFormOpen(true);
  }

  function openEdit(cat: CategoryWithCount) {
    setEditingId(cat.id);
    setSlugTouched(true);
    setShowAdvanced(false);
    setFieldErrors({});
    setForm({
      name: cat.name,
      slug: cat.slug,
      description: cat.description || "",
      image: cat.image || "",
      badgeLabel: cat.badgeLabel || "",
      isActive: Boolean(cat.isActive),
      sortOrder: cat.sortOrder,
      seoTitle: cat.seoTitle || "",
      seoDesc: cat.seoDesc || "",
    });
    setFormOpen(true);
  }

  function openDeleteDialog(cat: CategoryWithCount) {
    setDeleteTarget(cat);
    const firstAlternative = initialCategories.find((c) => c.id !== cat.id);
    setReassignId(firstAlternative ? String(firstAlternative.id) : "");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFieldErrors({});

    const payload = {
      name: form.name,
      slug: form.slug.trim() || slugify(form.name),
      description: form.description,
      image: form.image || null,
      badgeLabel: form.badgeLabel,
      isActive: form.isActive,
      sortOrder: form.sortOrder,
      seoTitle: form.seoTitle,
      seoDesc: form.seoDesc,
    };

    const res = editingId
      ? await updateCategoryAction({ id: editingId, ...payload })
      : await createCategoryAction(payload);

    setSaving(false);

    if (res.ok) {
      toast.success(
        res.message ||
          (editingId ? "Kategori berhasil diperbarui." : "Kategori berhasil ditambahkan."),
      );
      setFormOpen(false);
      setEditingId(null);
      router.refresh();
    } else {
      if (res.fieldErrors) setFieldErrors(res.fieldErrors);
      toast.error(res.error);
    }
  }

  async function handleReorder(id: number, direction: "up" | "down") {
    setBusyId(id);
    const res = await reorderCategoryAction(id, direction);
    setBusyId(null);
    if (res.ok) {
      toast.success(res.message || "Urutan diperbarui.");
      router.refresh();
    } else {
      toast.error(res.error);
    }
  }

  async function handleToggleActive(id: number, nextActive?: boolean) {
    setBusyId(id);
    const res = await toggleCategoryActiveAction(id, nextActive);
    setBusyId(null);
    if (res.ok) {
      toast.success(res.message || "Status kategori diperbarui.");
      router.refresh();
    } else {
      toast.error(res.error);
    }
  }

  async function handleConfirmDelete(withReassign: boolean) {
    if (!deleteTarget) return;
    setDeleting(true);

    const res = await deleteCategoryAction({
      id: deleteTarget.id,
      reassignToCategoryId: withReassign && reassignId ? Number(reassignId) : null,
    });

    setDeleting(false);

    if (res.ok) {
      toast.success(res.message || "Kategori berhasil dihapus.");
      setDeleteTarget(null);
      router.refresh();
    } else {
      toast.error(res.error);
    }
  }

  async function handleHideInsteadOfDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    const res = await toggleCategoryActiveAction(deleteTarget.id, false);
    setDeleting(false);
    if (res.ok) {
      toast.success(`Kategori "${deleteTarget.name}" disembunyikan dari toko.`);
      setDeleteTarget(null);
      router.refresh();
    } else {
      toast.error(res.error);
    }
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[oklch(0.18_0.015_60)]">
            Kategori Produk
          </h1>
          <p className="text-sm text-[oklch(0.45_0.02_70)] mt-1">
            Atur urutan, foto sampul, dan visibilitas kategori di halaman toko.
          </p>
        </div>

        <Button
          onClick={openCreate}
          className="w-full sm:w-auto min-h-11 px-5 rounded-full bg-[oklch(0.60_0.12_40)] hover:bg-[oklch(0.54_0.13_40)] text-[oklch(0.975_0.012_80)] font-semibold"
        >
          <Plus className="w-4 h-4 mr-1.5" /> Tambah Kategori
        </Button>
      </div>

      {/* Category list */}
      {initialCategories.length > 0 ? (
        <div className="space-y-3">
          {initialCategories.map((cat, idx) => {
            const isBusy = busyId === cat.id;
            return (
              <div
                key={cat.id}
                className="bg-white rounded-2xl border border-[oklch(0.87_0.022_75)] p-3.5 sm:p-4 flex flex-col md:flex-row md:items-center gap-3.5 sm:gap-4"
              >
                {/* Thumbnail + Info */}
                <div className="flex items-start sm:items-center gap-3.5 sm:gap-4 flex-1 min-w-0">
                  <div className="w-16 h-16 rounded-2xl overflow-hidden bg-[oklch(0.93_0.018_75)] border border-[oklch(0.87_0.022_75)] shrink-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={cat.image || "/placeholder-craft.svg"}
                      alt={cat.name}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="font-serif text-base sm:text-lg font-bold text-[oklch(0.18_0.015_60)] line-clamp-2 leading-snug">
                        {cat.name}
                      </h2>
                      {cat.badgeLabel && (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[oklch(0.60_0.12_40/12%)] text-[oklch(0.60_0.12_40)]">
                          {cat.badgeLabel}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-[oklch(0.95_0.020_80)] text-[oklch(0.35_0.02_65)]">
                        {cat.productCount} produk
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                          cat.isActive
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : "bg-stone-100 text-stone-600 border-stone-200"
                        }`}
                      >
                        {cat.isActive ? "Aktif" : "Disembunyikan"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center flex-wrap gap-2 w-full md:w-auto pt-3 md:pt-0 border-t md:border-t-0 border-[oklch(0.93_0.018_75)]">
                  <div className="flex items-center gap-1.5 mr-1">
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      disabled={isBusy || idx === 0}
                      onClick={() => handleReorder(cat.id, "up")}
                      aria-label={`Naikkan urutan ${cat.name}`}
                      className="min-h-11 min-w-11 rounded-xl"
                    >
                      <ArrowUp className="w-4 h-4" />
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      disabled={isBusy || idx === initialCategories.length - 1}
                      onClick={() => handleReorder(cat.id, "down")}
                      aria-label={`Turunkan urutan ${cat.name}`}
                      className="min-h-11 min-w-11 rounded-xl"
                    >
                      <ArrowDown className="w-4 h-4" />
                    </Button>
                  </div>

                  <Button
                    type="button"
                    variant="outline"
                    disabled={isBusy}
                    onClick={() => handleToggleActive(cat.id)}
                    className="flex-1 sm:flex-initial min-h-11 px-3.5 rounded-xl text-xs font-semibold justify-center"
                  >
                    {cat.isActive ? (
                      <>
                        <EyeOff className="w-4 h-4 mr-1.5 shrink-0" /> Sembunyikan
                      </>
                    ) : (
                      <>
                        <Eye className="w-4 h-4 mr-1.5 shrink-0" /> Aktifkan
                      </>
                    )}
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    disabled={isBusy}
                    onClick={() => openEdit(cat)}
                    className="flex-1 sm:flex-initial min-h-11 px-3.5 rounded-xl text-xs font-semibold justify-center"
                  >
                    <Pencil className="w-4 h-4 mr-1.5 shrink-0" /> Edit
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    disabled={isBusy}
                    onClick={() => openDeleteDialog(cat)}
                    className="flex-1 sm:flex-initial min-h-11 px-3.5 rounded-xl text-xs font-semibold justify-center text-red-700 border-red-200 hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4 mr-1.5 shrink-0" /> Hapus
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-dashed border-[oklch(0.87_0.022_75)] p-12 text-center space-y-3">
          <p className="text-sm text-[oklch(0.45_0.02_70)]">
            Belum ada kategori produk.
          </p>
          <Button
            onClick={openCreate}
            className="min-h-11 px-5 rounded-full bg-[oklch(0.60_0.12_40)] hover:bg-[oklch(0.54_0.13_40)] text-[oklch(0.975_0.012_80)]"
          >
            + Buat Kategori Pertama
          </Button>
        </div>
      )}

      {/* Add / Edit Dialog */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="w-[calc(100vw-1.5rem)] sm:max-w-lg max-h-[90dvh] flex flex-col gap-0 p-0 overflow-hidden">
          <DialogHeader className="px-5 pt-5 pb-4 pr-12 border-b border-[oklch(0.90_0.020_75)] shrink-0">
            <DialogTitle className="font-serif text-xl">
              {editingId ? "Edit Kategori" : "Tambah Kategori Baru"}
            </DialogTitle>
            <DialogDescription>
              Kategori memudahkan pembeli menelusuri produk sesuai jenisnya.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5 overscroll-contain">
              <div className="space-y-1.5">
                <Label htmlFor="cat-name">Nama Kategori</Label>
                <Input
                  id="cat-name"
                  value={form.name}
                  onChange={(e) => {
                    const nextName = e.target.value;
                    setForm((prev) => ({
                      ...prev,
                      name: nextName,
                      slug: !editingId && !slugTouched ? slugify(nextName) : prev.slug,
                    }));
                  }}
                  placeholder="Contoh: Tas Rajut"
                  className="h-11"
                  required
                />
                {fieldErrors.name && (
                  <p className="text-xs text-red-600">{fieldErrors.name[0]}</p>
                )}
              </div>

              <ImageUploader
                mode="single"
                label="Foto Sampul Kategori"
                value={form.image}
                onChange={(url) => setForm((prev) => ({ ...prev, image: url }))}
              />

              <div className="space-y-1.5">
                <Label htmlFor="cat-desc">Deskripsi Singkat</Label>
                <Textarea
                  id="cat-desc"
                  value={form.description}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, description: e.target.value }))
                  }
                  placeholder="Penjelasan singkat tentang koleksi di kategori ini..."
                  rows={3}
                />
                {fieldErrors.description && (
                  <p className="text-xs text-red-600">{fieldErrors.description[0]}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="cat-badge">Label Badge (Opsional)</Label>
                <Input
                  id="cat-badge"
                  value={form.badgeLabel}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, badgeLabel: e.target.value }))
                  }
                  placeholder="Contoh: Terlaris, Hadiah ♥, Bisa Request"
                  className="h-11"
                />
              </div>

              <label className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-[oklch(0.87_0.022_75)] bg-[oklch(0.975_0.012_80)] cursor-pointer min-h-12">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[oklch(0.18_0.015_60)]">
                    Tampilkan di Halaman Toko
                  </p>
                  <p className="text-xs text-[oklch(0.50_0.02_70)]">
                    Matikan jika ingin menyembunyikan kategori sementara
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, isActive: e.target.checked }))
                  }
                  className="w-5 h-5 shrink-0 accent-[oklch(0.60_0.12_40)]"
                />
              </label>

              {/* Collapsible Advanced Settings */}
              <div className="rounded-xl border border-[oklch(0.87_0.022_75)] p-3.5">
                <button
                  type="button"
                  onClick={() => setShowAdvanced((v) => !v)}
                  className="w-full flex items-center justify-between text-xs font-semibold text-[oklch(0.40_0.02_65)] min-h-10"
                >
                  <span>Pengaturan Lanjutan (Opsional)</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${showAdvanced ? "rotate-180" : ""}`}
                  />
                </button>

                {showAdvanced && (
                  <div className="mt-4 space-y-3 pt-3 border-t border-[oklch(0.90_0.020_75)]">
                    <div className="space-y-1.5">
                      <Label htmlFor="cat-slug">Slug URL</Label>
                      <Input
                        id="cat-slug"
                        value={form.slug}
                        onChange={(e) => {
                          setSlugTouched(true);
                          setForm((prev) => ({ ...prev, slug: e.target.value }));
                        }}
                        placeholder="otomatis-dari-nama"
                        className="h-11"
                      />
                      {fieldErrors.slug && (
                        <p className="text-xs text-red-600">{fieldErrors.slug[0]}</p>
                      )}
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="cat-seo-title">Judul SEO (Google)</Label>
                      <Input
                        id="cat-seo-title"
                        value={form.seoTitle}
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, seoTitle: e.target.value }))
                        }
                        className="h-11"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="cat-seo-desc">Deskripsi SEO (Google)</Label>
                      <Textarea
                        id="cat-seo-desc"
                        value={form.seoDesc}
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, seoDesc: e.target.value }))
                        }
                        rows={2}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="px-5 py-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom))] border-t border-[oklch(0.90_0.020_75)] bg-white shrink-0 flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setFormOpen(false)}
                className="min-h-11 rounded-full px-5"
              >
                Batal
              </Button>
              <Button
                type="submit"
                disabled={saving}
                className="min-h-11 rounded-full px-6 bg-[oklch(0.60_0.12_40)] hover:bg-[oklch(0.54_0.13_40)] text-[oklch(0.975_0.012_80)] font-semibold"
              >
                {saving
                  ? "Menyimpan..."
                  : editingId
                    ? "Simpan Perubahan"
                    : "Tambah Kategori"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Safe Delete Dialog */}
      <Dialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      >
        <DialogContent className="w-[calc(100vw-1.5rem)] sm:max-w-md max-h-[90dvh] overflow-y-auto p-5 sm:p-6">
          {deleteTarget && (
            <>
              <DialogHeader className="pr-8">
                <DialogTitle className="font-serif text-xl">
                  {deleteTarget.productCount > 0
                    ? "Kategori Masih Digunakan"
                    : "Hapus Kategori?"}
                </DialogTitle>
                <DialogDescription>
                  {deleteTarget.productCount > 0
                    ? `Kategori "${deleteTarget.name}" masih digunakan oleh ${deleteTarget.productCount} produk.`
                    : `Apakah Anda yakin ingin menghapus kategori "${deleteTarget.name}"?`}
                </DialogDescription>
              </DialogHeader>

              {deleteTarget.productCount === 0 ? (
                <div className="space-y-5 mt-2">
                  <div className="flex items-center gap-3 p-3 rounded-2xl bg-[oklch(0.95_0.020_80)] border border-[oklch(0.87_0.022_75)]">
                    <div className="w-12 h-12 rounded-xl overflow-hidden bg-white shrink-0">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={deleteTarget.image || "/placeholder-craft.svg"}
                        alt={deleteTarget.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-[oklch(0.18_0.015_60)] truncate">
                        {deleteTarget.name}
                      </p>
                      <p className="text-xs text-[oklch(0.50_0.02_70)]">
                        Tidak ada produk di kategori ini
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setDeleteTarget(null)}
                      className="min-h-11 rounded-full px-5"
                    >
                      Batal
                    </Button>
                    <Button
                      type="button"
                      disabled={deleting}
                      onClick={() => handleConfirmDelete(false)}
                      className="min-h-11 rounded-full px-5 bg-red-600 hover:bg-red-700 text-white"
                    >
                      {deleting ? "Menghapus..." : "Ya, Hapus Kategori"}
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4 mt-2">
                  <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 leading-relaxed">
                    Untuk menjaga agar produk tidak kehilangan kategori, pilih kategori tujuan
                    untuk memindahkan {deleteTarget.productCount} produk terlebih dahulu, atau
                    sembunyikan kategori ini saja.
                  </div>

                  {otherCategories.length > 0 ? (
                    <div className="space-y-1.5">
                      <Label htmlFor="reassign-category">Pindahkan produk ke kategori:</Label>
                      <select
                        id="reassign-category"
                        value={reassignId}
                        onChange={(e) => setReassignId(e.target.value)}
                        className="w-full h-11 rounded-xl border border-[oklch(0.87_0.022_75)] bg-white px-3 text-base md:text-sm"
                      >
                        {otherCategories.map((c) => (
                          <option key={c.id} value={String(c.id)}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  ) : (
                    <p className="text-xs text-red-700">
                      Belum ada kategori lain untuk menampung produk. Buat kategori baru terlebih
                      dahulu atau sembunyikan kategori ini.
                    </p>
                  )}

                  <div className="flex flex-col-reverse sm:flex-col gap-2 pt-1">
                    <Button
                      type="button"
                      variant="ghost"
                      disabled={deleting}
                      onClick={() => setDeleteTarget(null)}
                      className="w-full min-h-11 rounded-full sm:order-3"
                    >
                      Batal
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      disabled={deleting}
                      onClick={handleHideInsteadOfDelete}
                      className="w-full min-h-11 h-auto py-2.5 rounded-full whitespace-normal text-center sm:order-2"
                    >
                      Sembunyikan Kategori Saja
                    </Button>
                    <Button
                      type="button"
                      disabled={deleting || otherCategories.length === 0 || !reassignId}
                      onClick={() => handleConfirmDelete(true)}
                      className="w-full min-h-11 h-auto py-2.5 rounded-full bg-red-600 hover:bg-red-700 text-white whitespace-normal text-center sm:order-1"
                    >
                      {deleting
                        ? "Memindahkan & Menghapus..."
                        : "Pindahkan Produk & Hapus Kategori"}
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
