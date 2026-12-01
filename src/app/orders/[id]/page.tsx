import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatPrice } from "@/lib/utils";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ placed?: string }> };
export default async function OrderDetailPage({ params, searchParams }: Props) {
  const user = await requireUser();
  const { id } = await params;
  const { placed } = await searchParams;
  const order = await prisma.order.findFirst({
    where: { id, ...(user.role === "ADMIN" ? {} : { userId: user.id }) },
    include: { items: true },
  });
  if (!order) notFound();
  return <><SiteHeader /><main className="page-wrap">
    {placed === "1" && <div className="detail-card"><span className="eyebrow">Order confirmed</span><h2>Thank you for shopping with us.</h2><p>Your order has been received. We’ll keep you updated as it moves along.</p></div>}
    <span className="eyebrow">Order details</span><h1 className="page-title">#{order.id.slice(-8).toUpperCase()}</h1>
    <div className="detail-card"><p><strong>Status:</strong> {order.status}</p><p><strong>Placed:</strong> {order.createdAt.toLocaleString()}</p><p><strong>Payment:</strong> Cash on Delivery</p></div>
    <div className="detail-card"><h2>Items</h2><div className="order-items">{order.items.map((item) => <div className="order-item" key={item.id}><Image src={item.productImage} alt={item.productName} width={60} height={70} /><div className="order-item-info"><strong>{item.productName}</strong><small>{item.quantity} × {formatPrice(item.unitPrice.toString())}</small></div><strong>{formatPrice(item.lineTotal.toString())}</strong></div>)}</div>
      <p className="summary-row"><span>Subtotal</span><strong>{formatPrice(order.subtotal.toString())}</strong></p><p className="summary-row"><span>Shipping</span><strong>{order.shippingFee.isZero() ? "Complimentary" : formatPrice(order.shippingFee.toString())}</strong></p><p className="summary-row summary-total"><strong>Total</strong><strong>{formatPrice(order.total.toString())}</strong></p>
    </div>
    <div className="detail-card"><h2>Delivery details</h2><p>{order.fullName}</p><p>{order.address}, {order.city} {order.postalCode}</p><p>{order.phone} · {order.email}</p></div>
    <Link href="/orders" className="under-link">Back to my orders</Link>
  </main><SiteFooter /></>;
}
