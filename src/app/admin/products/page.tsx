import Link from "next/link";
import { AdminProductList } from "@/components/admin-product-list";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export default async function AdminProductsPage() {
  const products = await prisma.product.findMany({ include: { category: true }, orderBy: { createdAt: "desc" } });
  return <>
    <div className="admin-toolbar"><h2>Product management</h2><Link className="button button-dark" href="/admin/products/new">Add product</Link></div>
    <AdminProductList products={products.map((product) => ({ ...product, price: product.price.toString() }))} />
  </>;
}
