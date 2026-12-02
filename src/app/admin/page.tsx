import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Boxes,
  CircleDollarSign,
  Clock3,
  ShoppingBag,
  UsersRound,
} from "lucide-react";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const [products, customers, orders, revenue, recentOrders, lowStock, lowStockCount, pendingOrders] = await Promise.all([
    prisma.product.count(),
    prisma.user.count({ where: { role: "CUSTOMER" } }),
    prisma.order.count(),
    prisma.order.aggregate({ where: { status: { not: "CANCELLED" } }, _sum: { total: true } }),
    prisma.order.findMany({
      take: 5,
      include: { user: { select: { name: true, email: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.product.findMany({
      where: { stock: { lte: 5 } },
      select: { id: true, name: true, stock: true },
      orderBy: { stock: "asc" },
      take: 6,
    }),
    prisma.product.count({ where: { stock: { lte: 5 } } }),
    prisma.order.count({ where: { status: "PENDING" } }),
  ]);

  const stats = [
    { label: "Total revenue", value: formatPrice(revenue._sum.total?.toString() ?? "0"), note: "Excluding cancelled orders", icon: CircleDollarSign, tone: "sand" },
    { label: "Total orders", value: orders.toLocaleString(), note: `${pendingOrders} awaiting confirmation`, icon: ShoppingBag, tone: "lavender" },
    { label: "Products", value: products.toLocaleString(), note: "Across your collection", icon: Boxes, tone: "sage" },
    { label: "Customers", value: customers.toLocaleString(), note: "Registered shoppers", icon: UsersRound, tone: "peach" },
  ];

  return (
    <div className="admin-dashboard">
      <div className="admin-welcome">
        <div>
          <span className="eyebrow">YOUR STORE AT A GLANCE</span>
          <h2>Welcome to your dashboard</h2>
          <p>Here’s what’s happening across your store today.</p>
        </div>
        <Link href="/admin/products/new" className="button button-dark">
          <span>Add a product</span><ArrowUpRight size={15} aria-hidden="true" />
        </Link>
      </div>

      <div className="stat-grid">
        {stats.map(({ label, value, note, icon: Icon, tone }) => (
          <article className="stat-card" key={label}>
            <div className="stat-card-top">
              <span>{label}</span>
              <span className={`stat-icon stat-icon-${tone}`}><Icon size={18} strokeWidth={1.7} aria-hidden="true" /></span>
            </div>
            <strong>{value}</strong>
            <small>{note}</small>
          </article>
        ))}
      </div>

      <div className="admin-dashboard-grid">
        <section className="admin-panel admin-orders-panel">
          <div className="admin-section-heading">
            <div><span className="eyebrow">THE LATEST</span><h2>Recent orders</h2></div>
            <Link href="/admin/orders" className="admin-text-link">View all <ArrowRight size={14} aria-hidden="true" /></Link>
          </div>
          {recentOrders.length ? (
            <div className="table-wrap admin-table-wrap">
              <table className="admin-table">
                <thead><tr><th>Order</th><th>Customer</th><th>Date</th><th>Total</th><th>Status</th></tr></thead>
                <tbody>
                  {recentOrders.map((order) => (
                    <tr key={order.id}>
                      <td><Link className="admin-order-id" href={`/orders/${order.id}`}>#{order.id.slice(-8).toUpperCase()}</Link></td>
                      <td><span className="admin-customer-name">{order.user.name}</span><small className="admin-cell-subtitle">{order.user.email}</small></td>
                      <td>{order.createdAt.toLocaleDateString()}</td>
                      <td className="admin-price">{formatPrice(order.total.toString())}</td>
                      <td><span className={`admin-status status-${order.status.toLowerCase()}`}>{order.status.toLowerCase()}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="admin-empty"><ShoppingBag size={24} strokeWidth={1.5} aria-hidden="true" /><p>No orders yet</p><span>New orders will show up here.</span></div>
          )}
        </section>

        <section className="admin-panel admin-inventory-panel">
          <div className="admin-section-heading">
            <div><span className="eyebrow">STOCK CHECK</span><h2>Inventory watch</h2></div>
            <span className="admin-alert-count">{lowStockCount}</span>
          </div>
          <p className="admin-panel-description">Products with five units or fewer in stock.</p>
          {lowStock.length ? (
            <div className="inventory-list">
              {lowStock.map((item) => (
                <div className="inventory-item" key={item.id}>
                  <span className={`inventory-indicator ${item.stock === 0 ? "is-empty" : ""}`}><AlertTriangle size={14} aria-hidden="true" /></span>
                  <span className="inventory-name">{item.name}</span>
                  <strong className={item.stock === 0 ? "inventory-out" : ""}>{item.stock} <small>left</small></strong>
                </div>
              ))}
              <Link href="/admin/products" className="inventory-link">Review inventory <ArrowRight size={14} aria-hidden="true" /></Link>
            </div>
          ) : (
            <div className="inventory-clear"><Clock3 size={20} aria-hidden="true" /><span>Looking good — no low-stock products.</span></div>
          )}
        </section>
      </div>
      <p className="admin-footnote"><span /> Dashboard values reflect your latest saved store data. Revenue excludes cancelled orders.</p>
    </div>
  );
}
