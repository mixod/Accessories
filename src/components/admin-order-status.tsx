"use client";

import { useState } from "react";

const statuses = ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"];
export function AdminOrderStatus({ orderId, status }: { orderId: string; status: string }) {
  const [value, setValue] = useState(status);
  const [message, setMessage] = useState("");
  async function update(next: string) {
    setValue(next); setMessage("");
    const response = await fetch(`/api/orders/${orderId}/status`, {
      method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: next }),
    });
    const result = await response.json();
    if (!response.ok) { setValue(status); setMessage(result.error ?? "Update failed."); }
    else setMessage("Saved");
  }
  return <div className="status-control"><select aria-label="Order status" value={value} onChange={(event) => void update(event.target.value)}>{statuses.map((item) => <option key={item}>{item}</option>)}</select>{message && <small>{message}</small>}</div>;
}
