import Link from "next/link";
import { ArrowUpRight, Boxes, CircleAlert, PackageX } from "lucide-react";
import { AdminProductList } from "@/components/admin-product-list";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export default async function AdminProductsPage() {
  const products = await prisma.product.findMany({ include: { category: true }, orderBy: { createdAt: "desc" } });
  const lowStock = products.filter((product) => product.stock > 0 && product.stock <= 5).length;
  const outOfStock = products.filter((product) => product.stock === 0).length;

  return <>
    <div className="admin-listing-heading">
      <div><span className="eyebrow">YOUR CATALOG</span><h2>Product management</h2><p>Keep your collection, pricing, and stock up to date.</p></div>
      <Link className="button button-dark" href="/admin/products/new">Add product <ArrowUpRight size={15} aria-hidden="true" /></Link>
    </div>
    <div className="admin-mini-stats">
      <div><span className="mini-stat-icon"><Boxes size={16} aria-hidden="true" /></span><span><small>All products</small><strong>{products.length}</strong></span></div>
      <div><span className="mini-stat-icon mini-stat-warning"><CircleAlert size={16} aria-hidden="true" /></span><span><small>Low stock</small><strong>{lowStock}</strong></span></div>
      <div><span className="mini-stat-icon mini-stat-danger"><PackageX size={16} aria-hidden="true" /></span><span><small>Out of stock</small><strong>{outOfStock}</strong></span></div>
    </div>
    <AdminProductList products={products.map((product) => ({ ...product, price: product.price.toString() }))} />
  </>;
}
