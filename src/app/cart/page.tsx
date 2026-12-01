import { CartView } from "@/components/cart-view";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { requireUser } from "@/lib/auth";

export const dynamic = "force-dynamic";
export default async function CartPage() {
  await requireUser();
  return <><SiteHeader /><main className="page-wrap">
    <div className="page-top"><div><span className="eyebrow">Your picks, together</span><h1 className="page-title">Your bag</h1></div></div>
    <CartView />
  </main><SiteFooter /></>;
}
