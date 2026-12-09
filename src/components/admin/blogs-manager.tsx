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
import type { Blog } from "@/db/schema";
import { slugify } from "@/lib/format";
import {
  createBlogAction,
  deleteBlogAction,
  updateBlogAction,
} from "@/server/actions/blog.actions";

interface BlogsManagerProps {
  initialBlogs: Blog[];
}

interface BlogFormState {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  thumbnail: string;
  category: string;
  tags: string;
  status: "draft" | "published" | "scheduled";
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
};

export function BlogsManager({ initialBlogs }: BlogsManagerProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<BlogFormState>(emptyForm);

  function openCreate() {
    setEditingId(null);
    setForm(emptyForm);
    setOpen(true);
  }

  function openEdit(b: Blog) {
    setEditingId(b.id);
    setForm({
      title: b.title,
      slug: b.slug,
      excerpt: b.excerpt || "",
      content: b.content,
      thumbnail: b.thumbnail || "",
      category: b.category || "",
      tags: (b.tags || []).join(", "),
      status: b.status,
    });
    setOpen(true);
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);

    const payload = {
      title: form.title,
      slug: form.slug.trim() || slugify(form.title),
      excerpt: form.excerpt,
      content: form.content,
      thumbnail: form.thumbnail,
      category: form.category,
      tags: form.tags
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      status: form.status,
    };

    const res = editingId
      ? await updateBlogAction({ id: editingId, ...payload })
      : await createBlogAction(payload);

    setSaving(false);

    if (res.ok) {
      toast.success(res.message || (editingId ? "Artikel diperbarui" : "Artikel ditambahkan"));
      setOpen(false);
      setEditingId(null);
      setForm(emptyForm);
      router.refresh();
    } else {
      toast.error(res.error);
    }
  }

  async function handleDelete(id: number, title: string) {
    if (!confirm(`Yakin ingin menghapus artikel "${title}"?`)) return;
    const res = await deleteBlogAction(id);
    if (res.ok) {
      toast.success(res.message || "Artikel dihapus");
      router.refresh();
    } else {
      toast.error(res.error);
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-serif font-bold text-stone-900">Kelola Blog</h1>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger
            render={
              <Button
                onClick={openCreate}
                className="bg-[oklch(0.60_0.12_40)] hover:bg-[oklch(0.54_0.13_40)] text-[oklch(0.975_0.012_80)]"
              />
            }
          >
            <Plus className="w-4 h-4 mr-1" /> Tambah Artikel
          </DialogTrigger>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-auto">
            <DialogHeader>
              <DialogTitle>{editingId ? "Edit Artikel" : "Tambah Artikel"}</DialogTitle>
            </DialogHeader>
            <form onSubmit={onSubmit} className="space-y-4 mt-2">
              <div className="space-y-1">
                <Label>Judul</Label>
                <Input
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-1">
                <Label>Slug (opsional)</Label>
                <Input
                  value={form.slug}
                  placeholder="otomatis dari judul"
                  onChange={(e) => setForm({ ...form, slug: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label>Kategori</Label>
                  <Input
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                  />
                </div>
                <div className="space-y-1">
                  <Label>Status</Label>
                  <select
                    value={form.status}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        status: e.target.value as "draft" | "published" | "scheduled",
                      })
                    }
                    className="w-full h-9 rounded-md border border-input bg-background px-3 text-sm"
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published (Tayang)</option>
                    <option value="scheduled">Scheduled</option>
                  </select>
                </div>
              </div>
              <div className="space-y-1">
                <Label>Ringkasan (Excerpt)</Label>
                <Textarea
                  value={form.excerpt}
                  onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
                  rows={2}
                />
              </div>
              <div className="space-y-1">
                <Label>Konten</Label>
                <Textarea
                  value={form.content}
                  onChange={(e) => setForm({ ...form, content: e.target.value })}
                  rows={6}
                  required
                />
              </div>
              <div className="space-y-1">
                <Label>URL Thumbnail</Label>
                <Input
                  value={form.thumbnail}
                  onChange={(e) => setForm({ ...form, thumbnail: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <Label>Tags (pisahkan dengan koma)</Label>
                <Input
                  value={form.tags}
                  onChange={(e) => setForm({ ...form, tags: e.target.value })}
                />
              </div>
              <Button
                type="submit"
                disabled={saving}
                className="w-full bg-[oklch(0.60_0.12_40)] hover:bg-[oklch(0.54_0.13_40)] text-[oklch(0.975_0.012_80)]"
              >
                {saving ? "Menyimpan..." : editingId ? "Simpan Perubahan" : "Tambah Artikel"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="bg-white rounded-2xl border border-stone-200 shadow-sm overflow-auto">
        <table className="w-full text-sm">
          <thead className="bg-stone-50 text-stone-600">
            <tr>
              <th className="text-left px-4 py-3 font-medium">Judul</th>
              <th className="text-left px-4 py-3 font-medium">Kategori</th>
              <th className="text-left px-4 py-3 font-medium">Status</th>
              <th className="text-right px-4 py-3 font-medium">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {initialBlogs.map((b) => (
              <tr key={b.id} className="border-t border-stone-100">
                <td className="px-4 py-3 font-medium text-stone-900">{b.title}</td>
                <td className="px-4 py-3 text-stone-600">{b.category || "-"}</td>
                <td className="px-4 py-3">
                  <Badge variant={b.status === "published" ? "default" : "secondary"}>
                    {b.status}
                  </Badge>
                </td>
                <td className="px-4 py-3 text-right space-x-1">
                  <Button size="sm" variant="ghost" onClick={() => openEdit(b)}>
                    <Pencil className="w-4 h-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-red-600"
                    onClick={() => handleDelete(b.id, b.title)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </td>
              </tr>
            ))}
            {initialBlogs.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-stone-500">
                  Belum ada artikel.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
