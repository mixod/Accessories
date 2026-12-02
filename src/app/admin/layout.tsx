import "./admin.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { AdminNavigation } from "@/components/admin-navigation";
import { requireUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  await requireUser(true);

  return (
    <>
      <SiteHeader />
      <main className="page-wrap admin-page-wrap">
        <div className="page-top admin-page-heading">
          <div>
            <span className="eyebrow">MIXOD · STORE ADMINISTRATION</span>
            <h1 className="page-title">Store control room</h1>
            <p>Everything you need to keep your store running smoothly.</p>
          </div>
          <span className="admin-online"><span /> Admin workspace</span>
        </div>
        <div className="admin-shell">
          <AdminNavigation />
          <section className="admin-content">{children}</section>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
