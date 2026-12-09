import type { Metadata } from "next";
import { ProductsManager } from "@/components/admin/products-manager";
import { listCategoriesWithCounts } from "@/server/repositories/categories.repo";
import { listAdminProducts } from "@/server/repositories/products.repo";

export const metadata: Metadata = { title: "Katalog Produk" };
export const dynamic = "force-dynamic";

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ new?: string }>;
}) {
  const [products, categories, sp] = await Promise.all([
    listAdminProducts(),
    listCategoriesWithCounts(),
    searchParams,
  ]);

  return (
    <ProductsManager
      initialProducts={products}
      categories={categories}
      autoOpenNew={sp.new === "1"}
    />
  );
}
