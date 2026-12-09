"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, ExternalLink, Pencil, Plus, Trash2 } from "lucide-react";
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
import type { Blog } from "@/db/schema";
import { slugify } from "@/lib/format";
import {
  createBlogAction,
  deleteBlogAction,
  updateBlogAction,
} from "@/server/actions/blog.actions";

interface BlogsManagerProps {
  initialBlogs: Blog[];
  autoOpenNew?: boolean;
}

type BlogStatus = "draft" | "published" | "scheduled";

interface BlogFormState {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  thumbnail: string;
  category: string;
  tags: string;
  status: BlogStatus;
  seoTitle: string;
  seoDesc: string;
}

const emptyForm: BlogFormState = {
  title: "",
  slug: "",
  excerpt: "",
  content: "",
  thumbnail: "",
  category: "",
  tags: "",
  status: "draft",
  seoTitle: "",
  seoDesc: "",
};

const BLOG_STATUS_LABELS: Record<BlogStatus, { label: string; className: string }> = {
  published: {
    label: "Tayang",
    className: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  draft: {
    label: "Draft",
    className: "bg-amber-50 text-amber-800 border-amber-200",
  },
  scheduled: {
    label: "Terjadwal",
    className: "bg-sky-50 text-sky-800 border-sky-200",
  },
};

export function BlogsManager({ initialBlogs, autoOpenNew = false }: BlogsManagerProps) {
  const router = useRouter();
  const [formOpen, setFormOpen] = useState(autoOpenNew);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [slugTouched, setSlugTouched] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [saving, setSaving] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [form, setForm] = useState<BlogFormState>(emptyForm);

  // Delete Confirmation Dialog
  const [deleteTarget, setDeleteTarget] = useState<Blog | null>(null);
  const [deleting, setDeleting] = useState(false);

  function openCreate() {
    setEditingId(null);
    setSlugTouched(false);
    setShowAdvanced(false);
    setFieldErrors({});
    setForm(emptyForm);
    setFormOpen(true);
  }

  function openEdit(b: Blog) {
    setEditingId(b.id);
    setSlugTouched(true);
    setShowAdvanced(false);
    setFieldErrors({});
    setForm({
      title: b.title,
      slug: b.slug,
      excerpt: b.excerpt || "",
      content: b.content,
      thumbnail: b.thumbnail || "",
      category: b.category || "",
      tags: (b.tags || []).join(", "),
      status: b.status,
      seoTitle: b.seoTitle || "",
      seoDesc: b.seoDesc || "",
    });
    setFormOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setFieldErrors({});

    const payload = {
      title: form.title,
      slug: form.slug.trim() || slugify(form.title),
      excerpt: form.excerpt,
      content: form.content,
      thumbnail: form.thumbnail || null,
      category: form.category,
      tags: form.tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      status: form.status,
      seoTitle: form.seoTitle,
      seoDesc: form.seoDesc,
    };

    const res = editingId
      ? await updateBlogAction({ id: editingId, ...payload })
      : await createBlogAction(payload);

    setSaving(false);

    if (res.ok) {
      toast.success(
        res.message ||
          (editingId ? "Artikel berhasil diperbarui." : "Artikel berhasil ditambahkan."),
      );
      setFormOpen(false);
      setEditingId(null);
      setForm(emptyForm);
      router.refresh();
    } else {
      if (res.fieldErrors) setFieldErrors(res.fieldErrors);
      toast.error(res.error);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    const res = await deleteBlogAction(deleteTarget.id);
    setDeleting(false);

    if (res.ok) {
      toast.success(res.message || "Artikel berhasil dihapus.");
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
            Blog &amp; Artikel
          </h1>
          <p className="text-sm text-[oklch(0.45_0.02_70)] mt-1">
            Bagikan cerita, tutorial merajut, dan inspirasi hadiah kepada pengunjung.
          </p>
        </div>

        <Button
          onClick={openCreate}
          className="w-full sm:w-auto min-h-11 px-5 rounded-full bg-[oklch(0.60_0.12_40)] hover:bg-[oklch(0.54_0.13_40)] text-[oklch(0.975_0.012_80)] font-semibold"
        >
          <Plus className="w-4 h-4 mr-1.5" /> Tulis Artikel
        </Button>
      </div>

      {/* Blog list */}
      {initialBlogs.length > 0 ? (
        <div className="space-y-3">
          {initialBlogs.map((b) => {
            const statusInfo = BLOG_STATUS_LABELS[b.status] ?? BLOG_STATUS_LABELS.draft;
            return (
              <div
                key={b.id}
                className="bg-white rounded-2xl border border-[oklch(0.87_0.022_75)] p-3.5 sm:p-4 flex flex-col md:flex-row md:items-center gap-3.5 sm:gap-4"
              >
                <div className="flex items-start sm:items-center gap-3.5 sm:gap-4 flex-1 min-w-0">
                  <div className="w-20 h-14 rounded-xl overflow-hidden bg-[oklch(0.93_0.018_75)] border border-[oklch(0.87_0.022_75)] shrink-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={b.thumbnail || "/placeholder-craft.svg"}
                      alt={b.title}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <h2 className="font-serif text-base sm:text-lg font-bold text-[oklch(0.18_0.015_60)] line-clamp-2 leading-snug">
                        {b.title}
                      </h2>
                      {b.status === "published" && (
                        <a
                          href={`/blog/${b.slug}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 min-h-8 px-2 rounded-lg text-[11px] font-medium text-[oklch(0.60_0.12_40)] hover:underline shrink-0"
                        >
                          Lihat <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>

                    <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                      {b.category && (
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-[oklch(0.95_0.020_80)] text-[oklch(0.35_0.02_65)]">
                          {b.category}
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

                <div className="grid grid-cols-2 sm:flex items-center gap-2 w-full md:w-auto pt-3 md:pt-0 border-t md:border-t-0 border-[oklch(0.93_0.018_75)]">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => openEdit(b)}
                    className="min-h-11 px-4 rounded-xl text-xs font-semibold justify-center"
                  >
                    <Pencil className="w-4 h-4 mr-1.5" /> Edit
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setDeleteTarget(b)}
                    className="min-h-11 px-4 rounded-xl text-xs font-semibold justify-center text-red-700 border-red-200 hover:bg-red-50"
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
          <p className="text-sm text-[oklch(0.45_0.02_70)]">Belum ada artikel blog.</p>
          <Button
            onClick={openCreate}
            className="min-h-11 px-5 rounded-full bg-[oklch(0.60_0.12_40)] hover:bg-[oklch(0.54_0.13_40)] text-[oklch(0.975_0.012_80)]"
          >
            + Tulis Artikel Pertama
          </Button>
        </div>
      )}

      {/* Add / Edit Blog Dialog */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="w-[calc(100vw-1.5rem)] sm:max-w-2xl max-h-[90dvh] flex flex-col gap-0 p-0 overflow-hidden">
          <DialogHeader className="px-5 pt-5 pb-4 pr-12 border-b border-[oklch(0.90_0.020_75)] shrink-0">
            <DialogTitle className="font-serif text-xl">
              {editingId ? "Edit Artikel" : "Tulis Artikel Baru"}
            </DialogTitle>
            <DialogDescription>
              Artikel berstatus Tayang akan langsung muncul di halaman Blog toko.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0">
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5 overscroll-contain">
              <div className="space-y-1.5">
                <Label htmlFor="blog-title">Judul Artikel</Label>
                <Input
                  id="blog-title"
                  value={form.title}
                  onChange={(e) => {
                    const nextTitle = e.target.value;
                    setForm((prev) => ({
                      ...prev,
                      title: nextTitle,
                      slug: !editingId && !slugTouched ? slugify(nextTitle) : prev.slug,
                    }));
                  }}
                  placeholder="Contoh: Tips Merawat Tas Rajut Agar Awet"
                  className="h-11"
                  required
                />
                {fieldErrors.title && (
                  <p className="text-xs text-red-600">{fieldErrors.title[0]}</p>
                )}
              </div>

              <ImageUploader
                mode="single"
                label="Foto Sampul Artikel"
                value={form.thumbnail}
                onChange={(url) => setForm((prev) => ({ ...prev, thumbnail: url }))}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="blog-category">Topik / Kategori</Label>
                  <Input
                    id="blog-category"
                    value={form.category}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, category: e.target.value }))
                    }
                    placeholder="Contoh: Tutorial, Inspirasi"
                    className="h-11"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="blog-tags">Kata Kunci (Pisahkan Koma)</Label>
                  <Input
                    id="blog-tags"
                    value={form.tags}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, tags: e.target.value }))
                    }
                    placeholder="Contoh: rajut, perawatan, handmade"
                    className="h-11"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="blog-excerpt">Ringkasan Singkat</Label>
                <Textarea
                  id="blog-excerpt"
                  value={form.excerpt}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, excerpt: e.target.value }))
                  }
                  placeholder="Ringkasan 1-2 kalimat yang muncul di daftar artikel..."
                  rows={2}
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="blog-content">Isi Artikel</Label>
                <Textarea
                  id="blog-content"
                  value={form.content}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, content: e.target.value }))
                  }
                  placeholder="Tulis isi artikel di sini (mendukung ## subjudul dan **tebal**)..."
                  rows={8}
                  required
                />
                {fieldErrors.content && (
                  <p className="text-xs text-red-600">{fieldErrors.content[0]}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label>Status Publikasi</Label>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { value: "draft", label: "Draft" },
                      { value: "published", label: "Tayang" },
                      { value: "scheduled", label: "Terjadwal" },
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

              {/* Collapsible Slug & SEO */}
              <div className="rounded-xl border border-[oklch(0.87_0.022_75)] p-3.5">
                <button
                  type="button"
                  onClick={() => setShowAdvanced((v) => !v)}
                  className="w-full flex items-center justify-between text-xs font-semibold text-[oklch(0.40_0.02_65)] min-h-10"
                >
                  <span>Pengaturan Lanjutan (Slug &amp; SEO)</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${showAdvanced ? "rotate-180" : ""}`}
                  />
                </button>

                {showAdvanced && (
                  <div className="mt-4 space-y-3 pt-3 border-t border-[oklch(0.90_0.020_75)]">
                    <div className="space-y-1.5">
                      <Label htmlFor="blog-slug">Slug URL</Label>
                      <Input
                        id="blog-slug"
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
                      <Label htmlFor="blog-seo-title">Judul SEO (Google)</Label>
                      <Input
                        id="blog-seo-title"
                        value={form.seoTitle}
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, seoTitle: e.target.value }))
                        }
                        className="h-11"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="blog-seo-desc">Deskripsi SEO (Google)</Label>
                      <Textarea
                        id="blog-seo-desc"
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
                    : "Simpan Artikel"}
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
                <DialogTitle className="font-serif text-xl">Hapus Artikel?</DialogTitle>
                <DialogDescription>
                  Artikel &ldquo;{deleteTarget.title}&rdquo; akan dihapus permanen.
                </DialogDescription>
              </DialogHeader>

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
                  {deleting ? "Menghapus..." : "Ya, Hapus Artikel"}
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
