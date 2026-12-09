import type { Metadata } from "next";
import { BlogsManager } from "@/components/admin/blogs-manager";
import { listAdminBlogs } from "@/server/repositories/blogs.repo";

export const metadata: Metadata = { title: "Blog & Artikel" };
export const dynamic = "force-dynamic";

export default async function AdminBlogsPage({
  searchParams,
}: {
  searchParams: Promise<{ new?: string }>;
}) {
  const [blogs, sp] = await Promise.all([listAdminBlogs(), searchParams]);

  return <BlogsManager initialBlogs={blogs} autoOpenNew={sp.new === "1"} />;
}
