import { AdminCategoryManager } from "@/components/admin-category-manager";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export default async function AdminCategoriesPage() {
  const categories = await prisma.category.findMany({ include: { _count: { select: { products: true } } }, orderBy: { name: "asc" } });
  return <><h2>Category management</h2><AdminCategoryManager categories={categories} /></>;
}
