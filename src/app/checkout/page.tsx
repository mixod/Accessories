import { redirect } from "next/navigation";
import { CheckoutForm } from "@/components/checkout-form";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatPrice, FREE_SHIPPING_THRESHOLD, SHIPPING_FEE } from "@/lib/utils";

export const dynamic = "force-dynamic";
export default async function CheckoutPage() {
  const user = await requireUser();
  const cart = await prisma.cart.findUnique({ where: { userId: user.id }, include: { items: { include: { product: true } } } });
  if (!cart?.items.length) redirect("/cart");
  const subtotal = cart.items.reduce((sum, item) => sum + Number(item.product.discountPrice ?? item.product.price) * item.quantity, 0);
  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
  return <><SiteHeader /><main className="page-wrap">
    <div className="page-top"><div><span className="eyebrow">Almost yours</span><h1 className="page-title">Checkout</h1><p>Review your details and place a Cash on Delivery order.</p></div></div>
    <div className="checkout-layout"><CheckoutForm /><aside className="order-summary"><h2>Order summary</h2>{cart.items.map((item) => <p key={item.id}><span>{item.product.name} × {item.quantity}</span><strong>{formatPrice(Number(item.product.discountPrice ?? item.product.price) * item.quantity)}</strong></p>)}<p><span>Subtotal</span><strong>{formatPrice(subtotal)}</strong></p><p><span>Shipping</span><strong>{shipping ? formatPrice(shipping) : "Complimentary"}</strong></p><p className="summary-total"><strong>Total</strong><strong>{formatPrice(subtotal + shipping)}</strong></p></aside></div>
  </main><SiteFooter /></>;
}
