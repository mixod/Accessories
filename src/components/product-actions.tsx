"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function ProductActions({ productId, stock }: { productId: string; stock: number }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function add(redirectToCheckout: boolean) {
    setBusy(true); setMessage("");
    try {
      const response = await fetch("/api/cart", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, quantity: 1 }),
      });
      const result = await response.json();
      if (response.status === 401) { router.push("/login?next=/cart"); return; }
      if (!response.ok) throw new Error(result.error ?? "Could not add this item.");
      if (redirectToCheckout) router.push("/checkout");
      else setMessage("Added to bag.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not add this item.");
    } finally { setBusy(false); }
  }
  return <div>
    <div className="detail-actions">
      <button className="button button-dark" disabled={busy || stock < 1} onClick={() => void add(false)}>{busy ? "Adding…" : "Add to bag"}</button>
      <button className="button" disabled={busy || stock < 1} onClick={() => void add(true)}>Buy now</button>
    </div>
    {message && <p className="inline-message" role="status">{message}</p>}
  </div>;
}
