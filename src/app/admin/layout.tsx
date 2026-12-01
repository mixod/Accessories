import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { requireUser } from "@/lib/auth";

export const dynamic = "force-dynamic";
export default async function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  await requireUser(true);
  return <><SiteHeader /><main className="page-wrap">
    <div className="page-top"><div><span className="eyebrow">Store administration</span><h1 className="page-title">The back office</h1></div></div>
    <div className="admin-shell"><nav className="admin-nav" aria-label="Admin navigation">
      <Link href="/admin">Overview</Link><Link href="/admin/products">Products</Link><Link href="/admin/products/new">Add product</Link><Link href="/admin/categories">Categories</Link><Link href="/admin/orders">Orders</Link><Link href="/admin/customers">Customers</Link>
    </nav><section className="admin-content">{children}</section></div>
  </main><SiteFooter /></>;
}
