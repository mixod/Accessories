import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";
export default async function OrdersPage() {
  const user = await requireUser();
  const orders = await prisma.order.findMany({ where: { userId: user.id }, include: { _count: { select: { items: true } } }, orderBy: { createdAt: "desc" } });
  return <><SiteHeader /><main className="page-wrap">
    <div className="page-top"><div><span className="eyebrow">Your account</span><h1 className="page-title">My orders</h1></div></div>
    {orders.length ? <div className="table-wrap"><table><thead><tr><th>Order</th><th>Date</th><th>Items</th><th>Total</th><th>Status</th></tr></thead><tbody>{orders.map((order) => <tr key={order.id}><td><Link href={`/orders/${order.id}`}>#{order.id.slice(-8).toUpperCase()}</Link></td><td>{order.createdAt.toLocaleDateString()}</td><td>{order._count.items}</td><td>{formatPrice(order.total.toString())}</td><td>{order.status}</td></tr>)}</tbody></table></div> : <div className="empty-state"><h2>No orders just yet.</h2><p>Your next favorite is waiting to be found.</p><Link href="/shop" className="button button-dark">Shop the collection</Link></div>}
  </main><SiteFooter /></>;
}
