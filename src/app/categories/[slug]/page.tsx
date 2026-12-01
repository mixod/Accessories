import { notFound } from "next/navigation";
import { ProductCard } from "@/components/product-card";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };
export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;
  const category = await prisma.category.findUnique({ where: { slug }, include: { products: { include: { category: true }, orderBy: { createdAt: "desc" } } } });
  if (!category) notFound();
  return <><SiteHeader /><main className="page-wrap">
    <div className="page-top"><div><span className="eyebrow">Shop by category</span><h1 className="page-title">{category.name}</h1><p>{category.description}</p></div></div>
    {category.products.length ? <div className="product-grid">{category.products.map((product) => <ProductCard product={{ ...product, price: product.price.toString(), discountPrice: product.discountPrice?.toString() ?? null }} key={product.id} />)}</div> : <div className="empty-state"><h2>More lovely things are on their way.</h2><p>There are no products in this collection yet.</p></div>}
  </main><SiteFooter /></>;
}
