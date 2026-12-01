import { AdminOrderStatus } from "@/components/admin-order-status";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";
export default async function AdminOrdersPage() {
  const orders = await prisma.order.findMany({ include: { user: { select: { name: true, email: true } }, _count: { select: { items: true } } }, orderBy: { createdAt: "desc" } });
  return <><h2>Order management</h2>
    {orders.length ? <div className="table-wrap"><table><thead><tr><th>Order</th><th>Customer</th><th>Items</th><th>Total</th><th>Status</th></tr></thead><tbody>{orders.map((order) => <tr key={order.id}><td>#{order.id.slice(-8).toUpperCase()}<br /><small>{order.createdAt.toLocaleDateString()}</small></td><td>{order.user.name}<br /><small>{order.user.email}</small></td><td>{order._count.items}</td><td>{formatPrice(order.total.toString())}</td><td><AdminOrderStatus orderId={order.id} status={order.status} /></td></tr>)}</tbody></table></div> : <p className="muted">No orders have been placed yet.</p>}
  </>;
}
