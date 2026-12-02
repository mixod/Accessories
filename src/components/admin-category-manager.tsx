"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Tags } from "lucide-react";

type Category = { id: string; name: string; slug: string; description: string | null; _count: { products: number } };
export function AdminCategoryManager({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError("");
    const form = event.currentTarget;
    const body = Object.fromEntries(new FormData(form).entries());
    const response = await fetch("/api/categories", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const result = await response.json();
    setBusy(false);
    if (!response.ok) { setError(result.error ?? "Could not add category."); return; }
    form.reset(); router.refresh();
  }
  return <>
    <div className="admin-category-layout">
      <form className="admin-form form-stack admin-category-form" onSubmit={submit}>
        <div className="category-form-heading"><span className="category-form-icon"><Tags size={19} strokeWidth={1.5} aria-hidden="true" /></span><div><h3>Create a category</h3><p>Give shoppers an easy way to discover your products.</p></div></div>
        <label>Category name<input name="name" required minLength={2} placeholder="e.g. Everyday essentials" /></label>
        <label>Description <span className="muted">(optional)</span><input name="description" placeholder="A short introduction" /></label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="button button-dark" disabled={busy}>{busy ? "Adding…" : "Add category"} <span aria-hidden="true">→</span></button>
      </form>
      <section className="admin-category-list">
        <div className="admin-category-list-heading"><div><h3>All categories</h3><p>Your store’s product collections</p></div><span>{categories.length}</span></div>
        {categories.length ? (
          <div className="table-wrap admin-table-wrap">
            <table className="admin-table">
              <thead><tr><th>Category</th><th>Products</th></tr></thead>
              <tbody>
                {categories.map((category) => (
                  <tr key={category.id}>
                    <td><div className="admin-category-name"><span><Tags size={17} strokeWidth={1.5} aria-hidden="true" /></span><div><strong>{category.name}</strong><small>/{category.slug}</small></div></div></td>
                    <td><span className="category-product-count">{category._count.products} <small>{category._count.products === 1 ? "product" : "products"}</small></span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="admin-empty category-empty"><span className="admin-empty-icon"><Tags size={19} strokeWidth={1.5} aria-hidden="true" /></span><h3>No categories yet</h3><p>Create your first category to organize your products.</p></div>
        )}
      </section>
    </div>
  </>;
}
