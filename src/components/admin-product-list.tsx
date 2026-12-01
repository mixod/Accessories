"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { formatPrice } from "@/lib/utils";

type Product = { id: string; name: string; imageUrl: string; price: string; stock: number; category: { name: string } };
export function AdminProductList({ products }: { products: Product[] }) {
  const router = useRouter();
  const [message, setMessage] = useState("");
  async function remove(product: Product) {
    if (!window.confirm(`Delete “${product.name}”? This cannot be undone.`)) return;
    setMessage("");
    const response = await fetch(`/api/products/${product.id}`, { method: "DELETE" });
    const result = await response.json();
    if (!response.ok) { setMessage(result.error ?? "Could not delete product."); return; }
    router.refresh();
  }
  return <>
    {message && <p className="form-error" role="alert">{message}</p>}
    <div className="table-wrap"><table><thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Actions</th></tr></thead><tbody>
      {products.map((product) => <tr key={product.id}><td><div className="product-admin-row"><Image src={product.imageUrl} alt="" width={44} height={52} /><strong>{product.name}</strong></div></td><td>{product.category.name}</td><td>{formatPrice(product.price)}</td><td>{product.stock}</td><td><Link href={`/admin/products/${product.id}/edit`}>Edit</Link> · <button className="danger-button" onClick={() => void remove(product)}>Delete</button></td></tr>)}
    </tbody></table></div>
    {!products.length && <div className="empty-state"><p>No products yet. Add your first product to begin.</p></div>}
  </>;
}
