import Link from "next/link";
import { redirect } from "next/navigation";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { getSession, requireUser } from "@/lib/auth";

export const dynamic = "force-dynamic";
export default async function ProfilePage() {
  const user = await requireUser();
  async function signOut() {
    "use server";
    const session = await getSession();
    session.destroy();
    redirect("/login");
  }
  return <><SiteHeader /><main className="page-wrap">
    <span className="eyebrow">Your account</span><h1 className="page-title">Hello, {user.name.split(" ")[0]}.</h1>
    <div className="detail-card"><h2>Account details</h2><p>{user.name}</p><p className="muted">{user.email}</p><p className="muted small">Account type: {user.role.toLowerCase()}</p></div>
    <div className="detail-card"><h2>Your orders</h2><p>Keep an eye on delivery and revisit your past favorites.</p><Link className="button button-dark" href="/orders">View my orders</Link></div>
    {user.role === "ADMIN" && <div className="detail-card"><h2>Store administration</h2><p>Manage products, customers, and incoming orders.</p><Link className="button button-dark" href="/admin">Open dashboard</Link></div>}
    <form action={signOut}><button className="button">Sign out</button></form>
  </main><SiteFooter /></>;
}
