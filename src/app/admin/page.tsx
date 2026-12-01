import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";
export default async function AdminDashboard() {
  const [products, customers, orders, revenue, recentOrders, lowStock] = await Promise.all([
    prisma.product.count(),
    prisma.user.count({ where: { role: "CUSTOMER" } }),
    prisma.order.count(),
    prisma.order.aggregate({ where: { status: { not: "CANCELLED" } }, _sum: { total: true } }),
    prisma.order.findMany({ take: 5, include: { user: { select: { name: true, email: true } } }, orderBy: { createdAt: "desc" } }),
    prisma.product.findMany({ where: { stock: { lte: 5 } }, select: { id: true, name: true, stock: true }, orderBy: { stock: "asc" }, take: 6 }),
  ]);
  return <>
    <div className="stat-grid">
      <div className="stat-card"><span>Total products</span><strong>{products}</strong></div>
      <div className="stat-card"><span>Customers</span><strong>{customers}</strong></div>
      <div className="stat-card"><span>Total orders</span><strong>{orders}</strong></div>
      <div className="stat-card"><span>Order revenue*</span><strong>{formatPrice(revenue._sum.total?.toString() ?? "0")}</strong></div>
    </div>
    <div className="admin-toolbar"><h2>Recent orders</h2><Link className="under-link" href="/admin/orders">All orders</Link></div>
    {recentOrders.length ? <div className="table-wrap"><table><thead><tr><th>Order</th><th>Customer</th><th>Date</th><th>Total</th><th>Status</th></tr></thead><tbody>{recentOrders.map((order) => <tr key={order.id}><td><Link href={`/orders/${order.id}`}>#{order.id.slice(-8).toUpperCase()}</Link></td><td>{order.user.name}</td><td>{order.createdAt.toLocaleDateString()}</td><td>{formatPrice(order.total.toString())}</td><td>{order.status}</td></tr>)}</tbody></table></div> : <p className="muted">No orders have been placed yet.</p>}
    <div className="admin-toolbar" style={{ marginTop: 32 }}><h2>Inventory watch</h2><Link className="under-link" href="/admin/products">Manage products</Link></div>
    {lowStock.length ? <div className="table-wrap"><table><thead><tr><th>Product</th><th>Units remaining</th></tr></thead><tbody>{lowStock.map((item) => <tr key={item.id}><td>{item.name}</td><td>{item.stock}</td></tr>)}</tbody></table></div> : <p className="muted">All products have more than five units in stock.</p>}
    <p className="muted small" style={{ marginTop: 18 }}>*Revenue includes all orders except cancelled orders.</p>
  </>;
}
