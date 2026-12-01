"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { formatPrice } from "@/lib/utils";

type Product = {
  id: string;
  slug: string;
  name: string;
  imageUrl: string;
  price: string | number;
  discountPrice?: string | number | null;
  stock: number;
  category: { name: string };
};

export function ProductCard({ product }: { product: Product }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function addToCart() {
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: product.id, quantity: 1 }),
      });
      const result = await response.json();
      if (response.status === 401) {
        router.push("/login?next=/cart");
        return;
      }
      if (!response.ok) throw new Error(result.error ?? "Could not add this item.");
      setMessage("Added to bag");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not add this item.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <article className="product-card">
      <Link href={`/products/${product.slug}`} className="product-image">
        <Image src={product.imageUrl} alt={product.name} fill sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw" />
        {product.discountPrice && <span className="sale-tag">Sale</span>}
      </Link>
      <div className="product-meta"><span>{product.category.name}</span><span>{product.stock > 0 ? "In stock" : "Sold out"}</span></div>
      <Link href={`/products/${product.slug}`} className="product-name">{product.name}</Link>
      <div className="price-line">
        {product.discountPrice ? <><strong>{formatPrice(product.discountPrice)}</strong><del>{formatPrice(product.price)}</del></> : <strong>{formatPrice(product.price)}</strong>}
      </div>
      <button className="text-button" onClick={addToCart} disabled={busy || product.stock < 1}>{busy ? "Adding…" : "Add to bag"}</button>
      {message && <small className="inline-message" role="status">{message}</small>}
    </article>
  );
}
