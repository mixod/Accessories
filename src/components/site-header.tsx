import Link from "next/link";
import { ShoppingBag, UserRound } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { BrandLogo } from "@/components/brand-logo";

export async function SiteHeader() {
  const user = await getCurrentUser();
  return (
    <div className="site-navigation">
      <div className="announcement">
        <span>ACCESSORIES STORE</span>
        <span className="announcement-divider" aria-hidden="true">—</span>
        <span>Complimentary delivery over ₹2,999</span>
      </div>
      <header className="site-header">
        <BrandLogo />
        <nav className="main-nav" aria-label="Main navigation">
          <Link href="/shop">Shop</Link>
          <Link href="/shop?category=watches">Watches</Link>
          <Link href="/shop?category=bags">Bags</Link>
          <Link href="/shop?category=jewelry">Jewelry</Link>
        </nav>
        <div className="header-actions">
          {user ? <Link href="/profile" className="header-action"><UserRound size={17} /><span>Account</span></Link> : <Link href="/login" className="header-action"><UserRound size={17} /><span>Sign in</span></Link>}
          <Link href="/cart" className="header-action" aria-label="Shopping bag"><ShoppingBag size={17} /><span>Bag</span></Link>
        </div>
      </header>
    </div>
  );
}
