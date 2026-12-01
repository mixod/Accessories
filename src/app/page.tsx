import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { ProductCard } from "@/components/product-card";
import { prisma } from "@/lib/prisma";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [products, categories] = await Promise.all([
    prisma.product.findMany({ take: 4, include: { category: true }, orderBy: { createdAt: "desc" } }),
    prisma.category.findMany({ take: 4, orderBy: { name: "asc" } }),
  ]);
  return <>
    <SiteHeader />
    <main>
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow"><Sparkles size={14} /> The details make the look</span>
          <h1>Small details.<br /><em>Lasting</em> impression.</h1>
          <p>Meet the accessories you will reach for every day. Thoughtfully chosen, beautifully made, and always uniquely you.</p>
          <Link className="button button-dark" href="/shop">Explore the collection <ArrowRight size={16} /></Link>
          <div className="hero-note">Designed for your everyday, and everything after.</div>
        </div>
        <div className="hero-image">
          <Image src="/products/accessory.svg" alt="Elegant accessories from Accessories Store" fill priority sizes="(max-width: 760px) 100vw, 52vw" />
          <div className="image-caption"><span>ACCESSORIES STORE · THE EVERYDAY EDIT</span><strong>Made to be kept.</strong></div>
        </div>
      </section>
      <section className="section-wrap">
        <div className="section-heading"><div><span className="eyebrow">A considered collection</span><h2>Shop by category</h2></div><Link href="/shop" className="under-link">View everything <ArrowRight size={15} /></Link></div>
        <div className="category-grid">{categories.map((category, index) => <Link className={`category-tile tile-${index + 1}`} href={`/categories/${category.slug}`} key={category.id}><span>{String(index + 1).padStart(2, "0")}</span><strong>{category.name}</strong><ArrowRight size={17} /></Link>)}</div>
      </section>
      <section className="section-wrap feature-section">
        <div className="section-heading"><div><span className="eyebrow">The latest finds</span><h2>New & noteworthy</h2></div><Link href="/shop" className="under-link">Shop all products <ArrowRight size={15} /></Link></div>
        {products.length ? <div className="product-grid">{products.map((product) => <ProductCard key={product.id} product={{ ...product, price: product.price.toString(), discountPrice: product.discountPrice?.toString() ?? null }} />)}</div> : <div className="empty-state"><p>Products are being curated. Check back soon.</p></div>}
      </section>
      <section className="service-strip"><div><span>01</span><strong>Thoughtfully selected</strong><p>Everyday pieces that feel like you.</p></div><div><span>02</span><strong>Easy, considered delivery</strong><p>Complimentary over ₹2,999.</p></div><div><span>03</span><strong>Here when you need us</strong><p>Personal service, every time.</p></div></section>
    </main>
    <SiteFooter />
  </>;
}
