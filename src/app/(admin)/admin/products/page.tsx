import type { Metadata } from "next";
import { ProductsManager } from "@/components/admin/products-manager";
import { listCategoriesWithCounts } from "@/server/repositories/categories.repo";
import { listAdminProducts } from "@/server/repositories/products.repo";

export const metadata: Metadata = { title: "Kelola Produk" };
export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const [products, categories] = await Promise.all([
    listAdminProducts(),
    listCategoriesWithCounts(),
  ]);

  return <ProductsManager initialProducts={products} categories={categories} />;
}
