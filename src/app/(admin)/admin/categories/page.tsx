import type { Metadata } from "next";
import { CategoriesManager } from "@/components/admin/categories-manager";
import { listCategoriesWithCounts } from "@/server/repositories/categories.repo";

export const metadata: Metadata = { title: "Kategori Produk" };
export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage({
  searchParams,
}: {
  searchParams: Promise<{ new?: string }>;
}) {
  const [categories, sp] = await Promise.all([
    listCategoriesWithCounts(),
    searchParams,
  ]);

  return (
    <CategoriesManager
      initialCategories={categories}
      autoOpenNew={sp.new === "1"}
    />
  );
}
