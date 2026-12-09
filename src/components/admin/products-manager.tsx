"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ChevronDown,
  ExternalLink,
  Pencil,
  Plus,
  Search,
  Star,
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
import type { Category } from "@/db/schema";
import { formatRupiah, slugify } from "@/lib/format";
import {
  createProductAction,
  deleteProductAction,
  toggleProductFeaturedAction,
  toggleProductStatusAction,
  updateProductAction,
} from "@/server/actions/product.actions";
import type { ProductWithCategory } from "@/server/repositories/products.repo";

interface ProductsManagerProps {
  initialProducts: ProductWithCategory[];
  categories: Category[];
  autoOpenNew?: boolean;
}

type ProductStatus = "draft" | "published" | "archived";
type StatusFilter = "all" | ProductStatus;

interface ProductFormState {
  name: string;
  slug: string;
  description: string;
  material: string;
  price: string;
  categoryId: string;
  images: string[];
  status: ProductStatus;
  featured: boolean;
  sortOrder: string;
  seoTitle: string;
  seoDesc: string;
}

const MATERIAL_CHIPS = [
  "Cotton Yarn",
  "Milk Cotton",
  "Polyester Yarn",
  "Benang Rajut Premium",
];

const STATUS_TABS: Array<{ value: StatusFilter; label: string }> = [
  { value: "all", label: "Semua" },
  { value: "published", label: "Tayang" },
  { value: "draft", label: "Draft" },
  { value: "archived", label: "Arsip" },
];

const STATUS_LABELS: Record<ProductStatus, { label: string; className: string }> = {
  published: {
    label: "Tayang",
    className: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  draft: {
    label: "Draft",
    className: "bg-amber-50 text-amber-800 border-amber-200",
  },
  archived: {
    label: "Arsip",
    className: "bg-stone-100 text-stone-600 border-stone-200",
  },
};

function createEmptyForm(nextSortOrder: number): ProductFormState {
  return {
    name: "",
    slug: "",
    description: "",
    material: "",
    price: "",
    categoryId: "",
    images: [],
    status: "published",
    featured: false,
    sortOrder: String(nextSortOrder),
    seoTitle: "",
    seoDesc: "",
  };
}

export function ProductsManager({
  initialProducts,
  categories,
  autoOpenNew = false,
}: ProductsManagerProps) {
  const router = useRouter();
  const nextSortOrder =
    initialProducts.reduce((max, p) => Math.max(max, p.sortOrder ?? 0), 0) + 10;

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  // Form Dialog
  const [formOpen, setFormOpen] = useState(autoOpenNew);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [slugTouched, setSlugTouched] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [form, setForm] = useState<ProductFormState>(() =>
    createEmptyForm(nextSortOrder),
  );

  // Delete Confirmation Dialog
  const [deleteTarget, setDeleteTarget] = useState<ProductWithCategory | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return initialProducts.filter((p) => {
      if (statusFilter !== "all" && p.status !== statusFilter) return false;
      if (categoryFilter === "none" && p.categoryId !== null) return false;
      if (
        categoryFilter !== "all" &&
        categoryFilter !== "none" &&
        String(p.categoryId) !== categoryFilter
      ) {
        return false;
      }
      if (q) {
        const hay = `${p.name} ${p.material || ""} ${p.description || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [initialProducts, searchQuery, categoryFilter, statusFilter]);

  function openCreate() {
    setEditingId(null);
    setSlugTouched(false);
    setShowAdvanced(false);
    setFieldErrors({});
    setForm(createEmptyForm(nextSortOrder));
    setFormOpen(true);
  }

  function openEdit(p: ProductWithCategory) {
    setEditingId(p.id);
    setSlugTouched(true);
    setShowAdvanced(false);
    setFieldErrors({});
    setForm({
      name: p.name,
      slug: p.slug,
      description: p.description || "",
      material: p.material || "",
      price: p.price !== null && p.price !== undefined ? String(p.price) : "",
      categoryId: p.categoryId ? String(p.categoryId) : "",
      images: p.images ? [...p.images] : [],
      status: p.status,
      featured: Boolean(p.featured),
      sortOrder: String(p.sortOrder ?? 0),
      seoTitle: p.seoTitle || "",
      seoDesc: p.seoDesc || "",
    });
    setFormOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFieldErrors({});

    const payload = {
      name: form.name,
      slug: form.slug.trim() || slugify(form.name),
      description: form.description,
      material: form.material,
      price: form.price.trim() !== "" ? Number(form.price) : null,
      categoryId: form.categoryId ? Number(form.categoryId) : null,
      images: form.images,
      status: form.status,
      featured: form.featured,
      sortOrder: form.sortOrder.trim() !== "" ? Number(form.sortOrder) : 0,
      seoTitle: form.seoTitle,
      seoDesc: form.seoDesc,
    };

    const res = editingId
      ? await updateProductAction({ id: editingId, ...payload })
      : await createProductAction(payload);

    setSaving(false);

    if (res.ok) {
      toast.success(
        res.message ||
          (editingId ? "Produk berhasil diperbarui." : "Produk berhasil ditambahkan."),
      );
      setFormOpen(false);
      setEditingId(null);
      router.refresh();
    } else {
      if (res.fieldErrors) setFieldErrors(res.fieldErrors);
      toast.error(res.error);
    }
  }

  async function handleToggleStatus(p: ProductWithCategory) {
    setBusyId(p.id);
    const nextStatus: ProductStatus = p.status === "published" ? "draft" : "published";
    const res = await toggleProductStatusAction(p.id, nextStatus);
    setBusyId(null);
    if (res.ok) {
      toast.success(
        nextStatus === "published"
          ? `"${p.name}" sekarang tayang di toko.`
          : `"${p.name}" dipindahkan ke Draft.`,
      );
      router.refresh();
    } else {
      toast.error(res.error);
    }
  }

  async function handleToggleFeatured(p: ProductWithCategory) {
    setBusyId(p.id);
    const res = await toggleProductFeaturedAction(p.id);
    setBusyId(null);
    if (res.ok) {
      toast.success(res.message || "Status unggulan diperbarui.");
      router.refresh();
    } else {
      toast.error(res.error);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    const res = await deleteProductAction(deleteTarget.id);
    setDeleting(false);

    if (res.ok) {
      toast.success(res.message || "Produk berhasil dihapus.");
      setDeleteTarget(null);
      router.refresh();
    } else {
      toast.error(res.error);
    }
  }

  const parsedPricePreview = form.price.trim() !== "" ? Number(form.price) : null;

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[oklch(0.18_0.015_60)]">
            Katalog Produk
          </h1>
          <p className="text-sm text-[oklch(0.45_0.02_70)] mt-1">
            Kelola foto, harga, kategori, dan produk unggulan di halaman depan.
          </p>
        </div>

        <Button
          onClick={openCreate}
          className="w-full sm:w-auto min-h-11 px-5 rounded-full bg-[oklch(0.60_0.12_40)] hover:bg-[oklch(0.54_0.13_40)] text-[oklch(0.975_0.012_80)] font-semibold"
        >
          <Plus className="w-4 h-4 mr-1.5" /> + Tambah Produk
        </Button>
      </div>

      {/* Top Filter Bar */}
      <div className="bg-white rounded-2xl border border-[oklch(0.87_0.022_75)] p-3.5 sm:p-4 space-y-3.5 sm:space-y-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1 min-w-0">
            <Search className="w-4 h-4 text-[oklch(0.50_0.02_70)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <Input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama produk, bahan, atau deskripsi..."
              className="pl-10 h-11 rounded-xl"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter kategori"
            className="h-11 w-full sm:w-52 md:w-56 rounded-xl border border-[oklch(0.87_0.022_75)] bg-white px-3 text-base md:text-sm"
          >
            <option value="all">Semua Kategori</option>
            {categories.map((c) => (
              <option key={c.id} value={String(c.id)}>
                {c.name}
              </option>
            ))}
            <option value="none">Tanpa Kategori</option>
          </select>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => setStatusFilter(tab.value)}
              className={`min-h-10 px-4 rounded-full text-xs font-semibold transition-colors ${
                statusFilter === tab.value
                  ? "bg-[oklch(0.18_0.015_60)] text-[oklch(0.975_0.012_80)]"
                  : "bg-[oklch(0.95_0.020_80)] text-[oklch(0.40_0.02_65)] hover:bg-[oklch(0.90_0.025_75)]"
              }`}
            >
              {tab.label}
            </button>
          ))}
          <span className="text-xs text-[oklch(0.50_0.02_70)] ml-auto">
            {filteredProducts.length} produk ditampilkan
          </span>
        </div>
      </div>

      {/* Product Cards / List */}
      {filteredProducts.length > 0 ? (
        <div className="space-y-3">
          {filteredProducts.map((p) => {
            const isBusy = busyId === p.id;
            const statusInfo = STATUS_LABELS[p.status] ?? STATUS_LABELS.draft;

            return (
              <div
                key={p.id}
                className="bg-white rounded-2xl border border-[oklch(0.87_0.022_75)] p-3.5 sm:p-4 flex flex-col lg:flex-row lg:items-center gap-3.5 sm:gap-4"
              >
                {/* Thumbnail + Summary */}
                <div className="flex items-start sm:items-center gap-3.5 sm:gap-4 flex-1 min-w-0">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden bg-[oklch(0.93_0.018_75)] border border-[oklch(0.87_0.022_75)] shrink-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={p.images?.[0] || "/placeholder-craft.svg"}
                      alt={p.name}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="font-serif text-base sm:text-lg font-bold text-[oklch(0.18_0.015_60)] line-clamp-2 leading-snug">
                        {p.name}
                      </h2>
                      {p.status === "published" && (
                        <a
                          href={`/products/${p.slug}`}
                          target="_blank"
                          rel="noreferrer"
                          title="Lihat halaman produk di toko"
                          className="inline-flex items-center gap-1 min-h-8 px-2 rounded-lg text-[11px] font-medium text-[oklch(0.60_0.12_40)] hover:underline shrink-0"
                        >
                          Lihat <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>

                    <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                      <span className="text-sm font-semibold text-[oklch(0.60_0.12_40)]">
                        {formatRupiah(p.price)}
                      </span>
                      {p.categoryName && (
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-[oklch(0.95_0.020_80)] text-[oklch(0.35_0.02_65)]">
                          {p.categoryName}
                        </span>
                      )}
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${statusInfo.className}`}
                      >
                        {statusInfo.label}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Touch-friendly actions */}
                <div className="grid grid-cols-2 sm:flex sm:items-center sm:flex-wrap gap-2 w-full lg:w-auto pt-3 lg:pt-0 border-t lg:border-t-0 border-[oklch(0.93_0.018_75)]">
                  <Button
                    type="button"
                    variant="outline"
                    disabled={isBusy}
                    onClick={() => handleToggleStatus(p)}
                    className="min-h-11 px-3 rounded-xl text-xs font-semibold justify-center"
                  >
                    {p.status === "published" ? "Jadikan Draft" : "Tayangkan"}
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    disabled={isBusy}
                    onClick={() => handleToggleFeatured(p)}
                    className={`min-h-11 px-3 rounded-xl text-xs font-semibold justify-center ${
                      p.featured
                        ? "border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100"
                        : ""
                    }`}
                  >
                    <Star
                      className={`w-4 h-4 mr-1.5 shrink-0 ${
                        p.featured ? "fill-amber-500 text-amber-500" : ""
                      }`}
                    />
                    <span className="truncate">{p.featured ? "Unggulan" : "Jadikan Unggulan"}</span>
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    disabled={isBusy}
                    onClick={() => openEdit(p)}
                    className="min-h-11 px-3.5 rounded-xl text-xs font-semibold justify-center"
                  >
                    <Pencil className="w-4 h-4 mr-1.5" /> Edit
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    disabled={isBusy}
                    onClick={() => setDeleteTarget(p)}
                    className="min-h-11 px-3.5 rounded-xl text-xs font-semibold justify-center text-red-700 border-red-200 hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4 mr-1.5" /> Hapus
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-dashed border-[oklch(0.87_0.022_75)] p-12 text-center space-y-3">
          <p className="text-sm text-[oklch(0.45_0.02_70)]">
            {initialProducts.length === 0
              ? "Belum ada produk di katalog."
              : "Tidak ada produk yang cocok dengan filter pencarian."}
          </p>
          {initialProducts.length === 0 ? (
            <Button
              onClick={openCreate}
              className="min-h-11 px-5 rounded-full bg-[oklch(0.60_0.12_40)] hover:bg-[oklch(0.54_0.13_40)] text-[oklch(0.975_0.012_80)]"
            >
              + Tambah Produk Pertama
            </Button>
          ) : (
            <Button
              variant="outline"
              onClick={() => {
                setSearchQuery("");
                setCategoryFilter("all");
                setStatusFilter("all");
              }}
              className="min-h-11 px-5 rounded-full"
            >
              Reset Filter
            </Button>
          )}
        </div>
      )}

      {/* Guided Add / Edit Dialog */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="w-[calc(100vw-1.5rem)] sm:max-w-2xl max-h-[90dvh] flex flex-col gap-0 p-0 overflow-hidden">
          <DialogHeader className="px-5 pt-5 pb-4 pr-12 border-b border-[oklch(0.90_0.020_75)] shrink-0">
            <DialogTitle className="font-serif text-xl">
              {editingId ? "Edit Produk" : "Tambah Produk Baru"}
            </DialogTitle>
            <DialogDescription>
              Lengkapi foto dan informasi produk agar tampil rapi di halaman katalog.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5 overscroll-contain">
              {/* Photos */}
              <ImageUploader
                mode="multiple"
                label="Foto Produk"
                value={form.images}
                onChange={(urls) => setForm((prev) => ({ ...prev, images: urls }))}
              />

              {/* Product Name */}
              <div className="space-y-1.5">
                <Label htmlFor="prod-name">Nama Produk</Label>
                <Input
                  id="prod-name"
                  value={form.name}
                  onChange={(e) => {
                    const nextName = e.target.value;
                    setForm((prev) => ({
                      ...prev,
                      name: nextName,
                      slug: !editingId && !slugTouched ? slugify(nextName) : prev.slug,
                    }));
                  }}
                  placeholder="Contoh: Tas Rajut Bundar Pastel"
                  className="h-11"
                  required
                />
                {fieldErrors.name && (
                  <p className="text-xs text-red-600">{fieldErrors.name[0]}</p>
                )}
              </div>

              {/* Category + Price */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="prod-category">Kategori</Label>
                  <select
                    id="prod-category"
                    value={form.categoryId}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, categoryId: e.target.value }))
                    }
                    className="w-full h-11 rounded-xl border border-[oklch(0.87_0.022_75)] bg-white px-3 text-base md:text-sm"
                  >
                    <option value="">Tanpa Kategori</option>
                    {categories.map((c) => (
                      <option key={c.id} value={String(c.id)}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  {fieldErrors.categoryId && (
                    <p className="text-xs text-red-600">{fieldErrors.categoryId[0]}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="prod-price">Harga (Rp, Opsional)</Label>
                  <Input
                    id="prod-price"
                    type="number"
                    inputMode="numeric"
                    min={0}
                    step={500}
                    value={form.price}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, price: e.target.value }))
                    }
                    placeholder="Contoh: 185000"
                    className="h-11"
                  />
                  <p className="text-xs text-[oklch(0.50_0.02_70)]">
                    {parsedPricePreview !== null && Number.isFinite(parsedPricePreview)
                      ? `Tampil di toko: ${formatRupiah(parsedPricePreview)}`
                      : 'Kosongkan agar tampil "Hubungi Kami"'}
                  </p>
                  {fieldErrors.price && (
                    <p className="text-xs text-red-600">{fieldErrors.price[0]}</p>
                  )}
                </div>
              </div>

              {/* Material + Quick Chips */}
              <div className="space-y-2">
                <Label htmlFor="prod-material">Bahan / Material</Label>
                <Input
                  id="prod-material"
                  value={form.material}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, material: e.target.value }))
                  }
                  placeholder="Contoh: Milk Cotton Yarn"
                  className="h-11"
                />
                <div className="flex flex-wrap gap-2">
                  {MATERIAL_CHIPS.map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => setForm((prev) => ({ ...prev, material: chip }))}
                      className="min-h-10 px-3.5 py-1.5 rounded-full text-xs font-medium bg-[oklch(0.95_0.020_80)] hover:bg-[oklch(0.90_0.025_75)] text-[oklch(0.35_0.02_65)] border border-[oklch(0.87_0.022_75)]"
                    >
                      + {chip}
                    </button>
                  ))}
                </div>
              </div>

              {/* Description */}
              <div className="space-y-1.5">
                <Label htmlFor="prod-desc">Deskripsi Produk</Label>
                <Textarea
                  id="prod-desc"
                  value={form.description}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, description: e.target.value }))
                  }
                  placeholder="Ceritakan ukuran, keunikan, atau pilihan warna yang tersedia..."
                  rows={4}
                />
              </div>

              {/* Status Publikasi */}
              <div className="space-y-2">
                <Label>Status Publikasi</Label>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { value: "published", label: "Tayang" },
                      { value: "draft", label: "Draft" },
                      { value: "archived", label: "Arsip" },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setForm((prev) => ({ ...prev, status: opt.value }))}
                      className={`min-h-11 rounded-xl text-xs sm:text-sm font-semibold border transition-colors ${
                        form.status === opt.value
                          ? "bg-[oklch(0.60_0.12_40)] text-[oklch(0.975_0.012_80)] border-[oklch(0.60_0.12_40)]"
                          : "bg-white text-[oklch(0.35_0.02_65)] border-[oklch(0.87_0.022_75)] hover:bg-[oklch(0.95_0.020_80)]"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Featured Switch */}
              <label className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-[oklch(0.87_0.022_75)] bg-[oklch(0.975_0.012_80)] cursor-pointer min-h-12">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[oklch(0.18_0.015_60)]">
                    Tampilkan di Halaman Depan (Unggulan)
                  </p>
                  <p className="text-xs text-[oklch(0.50_0.02_70)]">
                    Produk unggulan muncul di bagian Produk Pilihan pada beranda
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, featured: e.target.checked }))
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
                  <span>Pengaturan Lanjutan (Slug, Urutan &amp; SEO)</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${showAdvanced ? "rotate-180" : ""}`}
                  />
                </button>

                {showAdvanced && (
                  <div className="mt-4 space-y-3 pt-3 border-t border-[oklch(0.90_0.020_75)]">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <Label htmlFor="prod-slug">Slug URL</Label>
                        <Input
                          id="prod-slug"
                          value={form.slug}
                          onChange={(e) => {
                            setSlugTouched(true);
                            setForm((prev) => ({ ...prev, slug: e.target.value }));
                          }}
                          className="h-11"
                        />
                        {fieldErrors.slug && (
                          <p className="text-xs text-red-600">{fieldErrors.slug[0]}</p>
                        )}
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="prod-sort">Urutan Tampil</Label>
                        <Input
                          id="prod-sort"
                          type="number"
                          inputMode="numeric"
                          min={0}
                          value={form.sortOrder}
                          onChange={(e) =>
                            setForm((prev) => ({ ...prev, sortOrder: e.target.value }))
                          }
                          className="h-11"
                        />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="prod-seo-title">Judul SEO (Google)</Label>
                      <Input
                        id="prod-seo-title"
                        value={form.seoTitle}
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, seoTitle: e.target.value }))
                        }
                        className="h-11"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="prod-seo-desc">Deskripsi SEO (Google)</Label>
                      <Textarea
                        id="prod-seo-desc"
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
                    : "Tambah Produk"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      >
        <DialogContent className="w-[calc(100vw-1.5rem)] sm:max-w-md max-h-[90dvh] overflow-y-auto p-5 sm:p-6">
          {deleteTarget && (
            <>
              <DialogHeader>
                <DialogTitle className="font-serif text-xl">Hapus Produk?</DialogTitle>
                <DialogDescription>
                  Produk &ldquo;{deleteTarget.name}&rdquo; akan dihapus permanen dari katalog.
                </DialogDescription>
              </DialogHeader>

              <div className="flex items-center gap-3 p-3 rounded-2xl bg-[oklch(0.95_0.020_80)] border border-[oklch(0.87_0.022_75)] mt-2">
                <div className="w-12 h-12 rounded-xl overflow-hidden bg-white shrink-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={deleteTarget.images?.[0] || "/placeholder-craft.svg"}
                    alt={deleteTarget.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-sm text-[oklch(0.18_0.015_60)] truncate">
                    {deleteTarget.name}
                  </p>
                  <p className="text-xs text-[oklch(0.50_0.02_70)]">
                    {formatRupiah(deleteTarget.price)}
                  </p>
                </div>
              </div>

              <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 mt-4">
                <Button
                  type="button"
                  variant="outline"
                  disabled={deleting}
                  onClick={() => setDeleteTarget(null)}
                  className="min-h-11 rounded-full px-5"
                >
                  Batal
                </Button>
                <Button
                  type="button"
                  disabled={deleting}
                  onClick={handleConfirmDelete}
                  className="min-h-11 rounded-full px-5 bg-red-600 hover:bg-red-700 text-white"
                >
                  {deleting ? "Menghapus..." : "Ya, Hapus Produk"}
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
