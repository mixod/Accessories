"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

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
    <form className="admin-form form-stack" onSubmit={submit}>
      <h2>Add category</h2><label>Category name<input name="name" required minLength={2} /></label>
      <label>Description <span className="muted">(optional)</span><input name="description" /></label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="button button-dark" disabled={busy}>{busy ? "Adding…" : "Add category"}</button>
    </form>
    <h2>All categories</h2><div className="table-wrap"><table><thead><tr><th>Name</th><th>Slug</th><th>Products</th></tr></thead><tbody>{categories.map((category) => <tr key={category.id}><td>{category.name}</td><td>{category.slug}</td><td>{category._count.products}</td></tr>)}</tbody></table></div>
  </>;
}
