import { AdminCategoryManager } from "@/components/admin-category-manager";
import { prisma } from "@/lib/prisma";
import { ArrowUpRight, Tags } from "lucide-react";

export const dynamic = "force-dynamic";
export default async function AdminCategoriesPage() {
  const categories = await prisma.category.findMany({ include: { _count: { select: { products: true } } }, orderBy: { name: "asc" } });
  const productCount = categories.reduce((total, category) => total + category._count.products, 0);

  return <>
    <div className="admin-listing-heading">
      <div><span className="eyebrow">ORGANIZE YOUR STORE</span><h2>Category management</h2><p>Group your products to make browsing effortless.</p></div>
      <span className="admin-category-total"><Tags size={16} aria-hidden="true" /> {categories.length} categories</span>
    </div>
    <div className="admin-category-summary">
      <span className="category-summary-icon"><Tags size={18} aria-hidden="true" /></span>
      <span><strong>{categories.length} categories</strong><small>Organizing {productCount} {productCount === 1 ? "product" : "products"} in your store</small></span>
      <ArrowUpRight size={16} aria-hidden="true" />
    </div>
    <AdminCategoryManager categories={categories} />
  </>;
}
