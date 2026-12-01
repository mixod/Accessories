"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export function CheckoutForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setError("");
    const body = Object.fromEntries(new FormData(event.currentTarget).entries());
    try {
      const response = await fetch("/api/orders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Could not place your order.");
      router.push(`/orders/${result.data.id}?placed=1`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not place your order.");
    } finally { setBusy(false); }
  }
  return (
    <form className="checkout-form form-stack" onSubmit={submit}>
      <div><span className="eyebrow">Delivery</span><h2>Where should we send it?</h2></div>
      <label>Full name<input name="fullName" autoComplete="name" required minLength={2} /></label>
      <div className="form-row">
        <label>Email<input name="email" type="email" autoComplete="email" required /></label>
        <label>Phone<input name="phone" type="tel" autoComplete="tel" required minLength={7} /></label>
      </div>
      <label>Delivery address<textarea name="address" autoComplete="street-address" required minLength={8} rows={3} /></label>
      <div className="form-row">
        <label>City<input name="city" autoComplete="address-level2" required /></label>
        <label>Postal code <span className="muted">(optional)</span><input name="postalCode" autoComplete="postal-code" /></label>
      </div>
      <div className="payment-note"><strong>Payment method</strong><span>Cash on Delivery (COD)</span></div>
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="button button-dark" disabled={busy}>{busy ? "Placing order…" : "Place order"}</button>
      <Link href="/cart" className="continue-link">Back to bag</Link>
    </form>
  );
}
