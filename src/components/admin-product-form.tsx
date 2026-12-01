"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

type Category = { id: string; name: string };
type Product = { id: string; name: string; description: string; price: string; discountPrice: string | null; stock: number; imageUrl: string; categoryId: string };

export function AdminProductForm({ categories, product }: { categories: Category[]; product?: Product }) {
  const router = useRouter();
  const imageUrl = product?.imageUrl ?? "/products/accessory.svg";
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError("");
    try {
      const form = event.currentTarget;
      const file = (new FormData(form).get("image") as File | null);
      let nextImageUrl = imageUrl;
      if (file && file.size > 0) {
        const upload = new FormData(); upload.set("file", file);
        const uploaded = await fetch("/api/upload", { method: "POST", body: upload });
        const result = await uploaded.json();
        if (!uploaded.ok) throw new Error(result.error ?? "Image upload failed.");
        nextImageUrl = result.data.imageUrl;
      }
      const body = Object.fromEntries(new FormData(form).entries());
      delete body.image;
      body.imageUrl = nextImageUrl;
      const response = await fetch(product ? `/api/products/${product.id}` : "/api/products", {
        method: product ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Could not save product.");
      router.push("/admin/products"); router.refresh();
    } catch (err) { setError(err instanceof Error ? err.message : "Could not save product."); }
    finally { setBusy(false); }
  }
  return (
    <form className="admin-form form-stack" onSubmit={submit}>
      <label>Product name<input name="name" defaultValue={product?.name} required minLength={2} /></label>
      <label>Description<textarea name="description" rows={5} defaultValue={product?.description} required minLength={10} /></label>
      <div className="form-row">
        <label>Price<input name="price" type="number" step="0.01" min="0.01" defaultValue={product?.price} required /></label>
        <label>Discount price<input name="discountPrice" type="number" step="0.01" min="0.01" defaultValue={product?.discountPrice ?? ""} /></label>
        <label>Stock<input name="stock" type="number" min="0" step="1" defaultValue={product?.stock ?? 0} required /></label>
      </div>
      <label>Category<select name="categoryId" defaultValue={product?.categoryId ?? categories[0]?.id} required>{categories.map((category) => <option value={category.id} key={category.id}>{category.name}</option>)}</select></label>
      <label>Product image (JPG, PNG, WebP; up to 5 MB)<input name="image" type="file" accept="image/jpeg,image/png,image/webp" /></label>
      <p className="muted small">Current image: {imageUrl}</p>
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="button button-dark" disabled={busy}>{busy ? "Saving…" : product ? "Save changes" : "Create product"}</button>
    </form>
  );
}
