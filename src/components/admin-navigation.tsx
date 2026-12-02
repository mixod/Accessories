"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowUpRight,
  Boxes,
  LayoutDashboard,
  PackagePlus,
  ShoppingBag,
  Tags,
  UsersRound,
} from "lucide-react";

const links = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/products", label: "Products", icon: Boxes },
  { href: "/admin/categories", label: "Categories", icon: Tags },
  { href: "/admin/orders", label: "Orders", icon: ShoppingBag },
  { href: "/admin/customers", label: "Customers", icon: UsersRound },
];

export function AdminNavigation() {
  const pathname = usePathname();

  return (
    <aside className="admin-sidebar">
      <span className="admin-nav-label">WORKSPACE</span>
      <nav className="admin-nav" aria-label="Admin navigation">
        {links.map(({ href, label, icon: Icon, exact }) => {
          const active = exact ? pathname === href : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={active ? "is-active" : undefined}
              aria-current={active ? "page" : undefined}
            >
              <Icon size={17} strokeWidth={1.8} aria-hidden="true" />
              <span>{label}</span>
              {active && <span className="admin-nav-indicator" />}
            </Link>
          );
        })}
      </nav>
      <div className="admin-sidebar-divider" />
      <Link className="admin-add-link" href="/admin/products/new">
        <span className="admin-add-icon"><PackagePlus size={17} aria-hidden="true" /></span>
        <span><strong>Add a product</strong><small>Grow your collection</small></span>
        <ArrowUpRight size={15} aria-hidden="true" />
      </Link>
      <Link className="admin-store-link" href="/shop">
        <span>View storefront</span><ArrowUpRight size={14} aria-hidden="true" />
      </Link>
    </aside>
  );
}
