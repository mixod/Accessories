import { AdminProductForm } from "@/components/admin-product-form";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export default async function NewProductPage() {
  const categories = await prisma.category.findMany({ orderBy: { name: "asc" } });
  return <><h2>Add a product</h2>{categories.length ? <AdminProductForm categories={categories} /> : <p>Create a category before adding products.</p>}</>;
}
