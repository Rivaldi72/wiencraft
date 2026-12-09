"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { Category } from "@/db/schema";
import { formatRupiah, slugify } from "@/lib/format";
import {
  createProductAction,
  deleteProductAction,
  updateProductAction,
} from "@/server/actions/product.actions";
import type { ProductWithCategory } from "@/server/repositories/products.repo";

interface ProductsManagerProps {
  initialProducts: ProductWithCategory[];
  categories: Category[];
}

interface ProductFormState {
  name: string;
  slug: string;
  description: string;
  material: string;
  price: string;
  categoryId: string;
  images: string;
  status: "draft" | "published" | "archived";
  featured: boolean;
}

const emptyForm: ProductFormState = {
  name: "",
  slug: "",
  description: "",
  material: "",
  price: "",
  categoryId: "",
  images: "",
  status: "published",
  featured: false,
};

export function ProductsManager({ initialProducts, categories }: ProductsManagerProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<ProductFormState>(emptyForm);

  function openCreate() {
    setEditingId(null);
    setForm(emptyForm);
    setOpen(true);
  }

  function openEdit(p: ProductWithCategory) {
    setEditingId(p.id);
    setForm({
      name: p.name,
      slug: p.slug,
      description: p.description || "",
      material: p.material || "",
      price: p.price !== null && p.price !== undefined ? String(p.price) : "",
      categoryId: p.categoryId ? String(p.categoryId) : "",
      images: (p.images || []).join("\n"),
      status: p.status,
      featured: Boolean(p.featured),
    });
    setOpen(true);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);

    const payload = {
      name: form.name,
      slug: form.slug.trim() || slugify(form.name),
      description: form.description,
      material: form.material,
      price: form.price.trim() ? Number(form.price) : null,
      categoryId: form.categoryId ? Number(form.categoryId) : null,
      images: form.images
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean),
      status: form.status,
      featured: form.featured,
    };

    const res = editingId
      ? await updateProductAction({ id: editingId, ...payload })
      : await createProductAction(payload);

    setSaving(false);

    if (res.ok) {
      toast.success(res.message || (editingId ? "Produk diperbarui" : "Produk ditambahkan"));
      setOpen(false);
      setEditingId(null);
      setForm(emptyForm);
      router.refresh();
    } else {
      toast.error(res.error);
    }
  }

  async function handleDelete(id: number, name: string) {
    if (!confirm(`Yakin ingin menghapus produk "${name}"?`)) return;
    const res = await deleteProductAction(id);
    if (res.ok) {
      toast.success(res.message || "Produk dihapus");
      router.refresh();
    } else {
      toast.error(res.error);
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-serif font-bold text-stone-900">Kelola Produk</h1>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger
            render={
              <Button
                onClick={openCreate}
                className="bg-[oklch(0.60_0.12_40)] hover:bg-[oklch(0.54_0.13_40)] text-[oklch(0.975_0.012_80)]"
              />
            }
          >
            <Plus className="w-4 h-4 mr-1" /> Tambah Produk
          </DialogTrigger>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-auto">
            <DialogHeader>
              <DialogTitle>{editingId ? "Edit Produk" : "Tambah Produk"}</DialogTitle>
            </DialogHeader>
            <form onSubmit={onSubmit} className="space-y-4 mt-2">
              <div className="space-y-1">
                <Label>Nama Produk</Label>
                <Input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-1">
                <Label>Slug (opsional)</Label>
                <Input
                  value={form.slug}
                  placeholder="otomatis dari nama produk"
                  onChange={(e) => setForm({ ...form, slug: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label>Kategori</Label>
                  <select
                    value={form.categoryId}
                    onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                    className="w-full h-9 rounded-md border border-input bg-background px-3 text-sm"
                  >
                    <option value="">Tanpa Kategori</option>
                    {categories.map((c) => (
                      <option key={c.id} value={String(c.id)}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <Label>Status</Label>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        status: e.target.value as "draft" | "published" | "archived",
                      })
                    }
                    className="w-full h-9 rounded-md border border-input bg-background px-3 text-sm"
                  >
                    <option value="published">Published (Tayang)</option>
                    <option value="draft">Draft</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label>Harga (Rp, opsional)</Label>
                  <Input
                    type="number"
                    min={0}
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                  />
                </div>
                <div className="space-y-1">
                  <Label>Material</Label>
                  <Input
                    value={form.material}
                    onChange={(e) => setForm({ ...form, material: e.target.value })}
                  />
                </div>
              </div>
              <div className="space-y-1">
                <Label>Deskripsi</Label>
                <Textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  rows={3}
                />
              </div>
              <div className="space-y-1">
                <Label>URL Foto (satu per baris)</Label>
                <Textarea
                  value={form.images}
                  onChange={(e) => setForm({ ...form, images: e.target.value })}
                  rows={3}
                />
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                />
                Tampilkan sebagai Produk Unggulan
              </label>
              <Button
                type="submit"
                disabled={saving}
                className="w-full bg-[oklch(0.60_0.12_40)] hover:bg-[oklch(0.54_0.13_40)] text-[oklch(0.975_0.012_80)]"
              >
                {saving ? "Menyimpan..." : editingId ? "Simpan Perubahan" : "Tambah Produk"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-auto">
        <table className="w-full text-sm">
          <thead className="bg-stone-50 text-stone-600">
            <tr>
              <th className="text-left px-4 py-3 font-medium">Nama</th>
              <th className="text-left px-4 py-3 font-medium">Kategori</th>
              <th className="text-left px-4 py-3 font-medium">Harga</th>
              <th className="text-left px-4 py-3 font-medium">Status</th>
              <th className="text-right px-4 py-3 font-medium">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {initialProducts.map((p) => (
              <tr key={p.id} className="border-t border-stone-100">
                <td className="px-4 py-3 font-medium text-stone-900">
                  {p.name}
                  {p.featured && (
                    <span className="ml-2 text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-semibold">
                      Unggulan
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 text-stone-600">{p.categoryName || "-"}</td>
                <td className="px-4 py-3">{formatRupiah(p.price)}</td>
                <td className="px-4 py-3">
                  <Badge variant={p.status === "published" ? "default" : "secondary"}>
                    {p.status}
                  </Badge>
                </td>
                <td className="px-4 py-3 text-right space-x-1">
                  <Button size="sm" variant="ghost" onClick={() => openEdit(p)}>
                    <Pencil className="w-4 h-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-red-600"
                    onClick={() => handleDelete(p.id, p.name)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </td>
              </tr>
            ))}
            {initialProducts.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-stone-500">
                  Belum ada produk.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
