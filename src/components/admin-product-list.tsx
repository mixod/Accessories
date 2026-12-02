"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Boxes } from "lucide-react";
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
    {products.length ? (
      <div className="table-wrap admin-table-wrap">
        <table className="admin-table admin-products-table">
          <thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock status</th><th>Actions</th></tr></thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.id}>
                <td><div className="product-admin-row"><Image src={product.imageUrl} alt="" width={44} height={52} /><strong>{product.name}</strong></div></td>
                <td><span className="admin-category-pill">{product.category.name}</span></td>
                <td className="admin-price">{formatPrice(product.price)}</td>
                <td><span className={`admin-stock ${product.stock === 0 ? "stock-empty" : product.stock <= 5 ? "stock-low" : "stock-available"}`}><i />{product.stock === 0 ? "Out of stock" : product.stock <= 5 ? `${product.stock} left` : `${product.stock} in stock`}</span></td>
                <td><div className="admin-row-actions"><Link href={`/admin/products/${product.id}/edit`}>Edit</Link><button className="danger-button" onClick={() => void remove(product)}>Delete</button></div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    ) : (
      <div className="admin-empty admin-products-empty"><span className="admin-empty-icon"><Boxes size={22} strokeWidth={1.5} aria-hidden="true" /></span><h3>Your catalog is ready for its first product</h3><p>Add a product to start building your collection.</p><Link className="button button-dark" href="/admin/products/new">Add your first product</Link></div>
    )}
  </>;
}
