import type { Metadata } from "next";
import { BlogsManager } from "@/components/admin/blogs-manager";
import { listAdminBlogs } from "@/server/repositories/blogs.repo";

export const metadata: Metadata = { title: "Kelola Blog" };
export const dynamic = "force-dynamic";

export default async function AdminBlogsPage() {
  const blogs = await listAdminBlogs();
  return <BlogsManager initialBlogs={blogs} />;
}
