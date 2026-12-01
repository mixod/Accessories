import type { Metadata } from "next";
import { ProductCard } from "@/components/product-card";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Shop" };

type Props = { searchParams: Promise<{ search?: string; category?: string }> };
export default async function ShopPage({ searchParams }: Props) {
  const params = await searchParams;
  const search = params.search?.trim() ?? "";
  const categories = await prisma.category.findMany({ orderBy: { name: "asc" } });
  const products = await prisma.product.findMany({
    where: {
      ...(search ? { OR: [{ name: { contains: search, mode: "insensitive" as const } }, { description: { contains: search, mode: "insensitive" as const } }] } : {}),
      ...(params.category ? { category: { slug: params.category } } : {}),
    },
    include: { category: true },
    orderBy: { createdAt: "desc" },
  });
  return <><SiteHeader /><main className="page-wrap">
    <div className="page-top"><div><span className="eyebrow">Find your finishing touch</span><h1 className="page-title">The collection</h1><p>Considered accessories for wherever the day takes you.</p></div></div>
    <form className="shop-toolbar" action="/shop">
      <input type="search" name="search" defaultValue={search} placeholder="Search the collection…" aria-label="Search products" />
      <select name="category" defaultValue={params.category ?? ""} aria-label="Filter by category"><option value="">All categories</option>{categories.map((category) => <option value={category.slug} key={category.id}>{category.name}</option>)}</select>
      <button className="button button-dark">Search</button>
    </form>
    {products.length ? <div className="product-grid">{products.map((product) => <ProductCard key={product.id} product={{ ...product, price: product.price.toString(), discountPrice: product.discountPrice?.toString() ?? null }} />)}</div> : <div className="empty-state"><h2>No pieces found</h2><p>Try a different search or category.</p></div>}
  </main><SiteFooter /></>;
}
