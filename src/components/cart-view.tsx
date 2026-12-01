"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { formatPrice, FREE_SHIPPING_THRESHOLD, SHIPPING_FEE } from "@/lib/utils";

type CartLine = { id: string; quantity: number; product: { id: string; name: string; imageUrl: string; price: string; originalPrice: string; stock: number } };

export function CartView() {
  const [items, setItems] = useState<CartLine[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    fetch("/api/cart")
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok) throw new Error(result.error ?? "Could not load cart.");
        if (active) setItems(result.data.items);
      })
      .catch((err: unknown) => {
        if (active) setError(err instanceof Error ? err.message : "Could not load cart.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  async function refresh() {
    try {
      const response = await fetch("/api/cart");
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Could not load cart.");
      setItems(result.data.items);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load cart.");
    } finally { setLoading(false); }
  }
  async function changeItem(id: string, quantity?: number) {
    setError("");
    const response = quantity == null
      ? await fetch(`/api/cart/${id}`, { method: "DELETE" })
      : await fetch(`/api/cart/${id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ quantity }) });
    const result = await response.json();
    if (!response.ok) { setError(result.error ?? "Cart update failed."); return; }
    await refresh();
  }
  const subtotal = items.reduce((sum, item) => sum + Number(item.product.price) * item.quantity, 0);
  if (loading) return <p className="state-message">Loading your bag…</p>;
  if (!items.length) return <div className="empty-state"><h2>Your bag is taking a little break.</h2><p>Discover something you will love.</p><Link className="button button-dark" href="/shop">Explore the collection</Link></div>;
  return (
    <div className="cart-layout">
      <div className="cart-list">
        {items.map((item) => <article className="cart-item" key={item.id}>
          <div className="cart-image"><Image src={item.product.imageUrl} alt={item.product.name} fill sizes="120px" /></div>
          <div className="cart-item-info">
            <h2>{item.product.name}</h2><p>{formatPrice(item.product.price)}</p>
            <div className="quantity-control">
              <button aria-label="Decrease quantity" disabled={item.quantity <= 1} onClick={() => void changeItem(item.id, item.quantity - 1)}>−</button>
              <span>{item.quantity}</span>
              <button aria-label="Increase quantity" disabled={item.quantity >= item.product.stock} onClick={() => void changeItem(item.id, item.quantity + 1)}>+</button>
            </div>
          </div>
          <div className="cart-line-end"><strong>{formatPrice(Number(item.product.price) * item.quantity)}</strong><button className="remove-button" onClick={() => void changeItem(item.id)}>Remove</button></div>
        </article>)}
      </div>
      <aside className="summary-card">
        <h2>Order summary</h2><div className="summary-row"><span>Subtotal</span><strong>{formatPrice(subtotal)}</strong></div>
        <div className="summary-row"><span>Shipping</span><span>{subtotal >= FREE_SHIPPING_THRESHOLD ? "Complimentary" : formatPrice(SHIPPING_FEE)}</span></div>
        <p className="muted small">Shipping is complimentary on orders over ₹2,999.</p>
        <div className="summary-row summary-total"><span>Total</span><strong>{formatPrice(subtotal + (subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE))}</strong></div>
        {error && <p className="form-error" role="alert">{error}</p>}
        <Link className="button button-dark full-width" href="/checkout">Continue to checkout</Link>
        <Link className="continue-link" href="/shop">Continue shopping</Link>
      </aside>
    </div>
  );
}
