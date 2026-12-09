import type { Metadata } from "next";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { listAdminBlogs } from "@/server/repositories/blogs.repo";
import { listCategoriesWithCounts } from "@/server/repositories/categories.repo";
import { listAdminProducts } from "@/server/repositories/products.repo";

export const metadata: Metadata = { title: "Dashboard" };
export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const [allProducts, allBlogs, allCategories] = await Promise.all([
    listAdminProducts(),
    listAdminBlogs(),
    listCategoriesWithCounts(),
  ]);

  const publishedProducts = allProducts.filter((p) => p.status === "published").length;
  const publishedBlogs = allBlogs.filter((b) => b.status === "published").length;
  const draftBlogs = allBlogs.filter((b) => b.status === "draft").length;

  return (
    <div>
      <h1 className="text-2xl font-serif font-bold text-stone-900 mb-6">Dashboard</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-stone-500">Total Produk</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{allProducts.length}</div>
            <p className="text-xs text-stone-500 mt-1">{publishedProducts} tayang di toko</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-stone-500">Total Kategori</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{allCategories.length}</div>
            <p className="text-xs text-stone-500 mt-1">
              {allCategories.filter((c) => c.isActive).length} aktif
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-stone-500">Blog Tayang</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{publishedBlogs}</div>
            <p className="text-xs text-stone-500 mt-1">Dari {allBlogs.length} artikel</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-stone-500">Blog Draft</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{draftBlogs}</div>
            <p className="text-xs text-stone-500 mt-1">Belum dipublikasikan</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
