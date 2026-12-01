import { notFound } from "next/navigation";
import { AdminProductForm } from "@/components/admin-product-form";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ id: string }> };
export default async function EditProductPage({ params }: Props) {
  const { id } = await params;
  const [product, categories] = await Promise.all([
    prisma.product.findUnique({ where: { id } }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
  ]);
  if (!product) notFound();
  return <><h2>Edit product</h2><AdminProductForm categories={categories} product={{ ...product, price: product.price.toString(), discountPrice: product.discountPrice?.toString() ?? null }} /></>;
}
