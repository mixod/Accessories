import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductActions } from "@/components/product-actions";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const product = await prisma.product.findUnique({ where: { slug }, select: { name: true, description: true } });
  return { title: product?.name ?? "Product", description: product?.description };
}
export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const product = await prisma.product.findUnique({ where: { slug }, include: { category: true } });
  if (!product) notFound();
  return <><SiteHeader /><main className="page-wrap">
    <p className="muted small"><Link href="/shop">Shop</Link> / <Link href={`/categories/${product.category.slug}`}>{product.category.name}</Link></p>
    <div className="product-detail">
      <div className="detail-image"><Image src={product.imageUrl} alt={product.name} fill sizes="(max-width: 700px) 100vw, 55vw" priority /></div>
      <div className="detail-copy">
        <span className="eyebrow">{product.category.name}</span><h1>{product.name}</h1>
        <div className="detail-price">{formatPrice(product.discountPrice?.toString() ?? product.price.toString())}{product.discountPrice && <del>{formatPrice(product.price.toString())}</del>}</div>
        <p>{product.description}</p>
        <p className="stock-note">{product.stock > 0 ? `${product.stock} available` : "Currently out of stock"}</p>
        <ProductActions productId={product.id} stock={product.stock} />
        <p className="muted small">Secure checkout · Cash on Delivery available</p>
      </div>
    </div>
  </main><SiteFooter /></>;
}
