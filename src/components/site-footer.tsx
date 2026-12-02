import { BrandLogo } from "@/components/brand-logo";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <BrandLogo />
      <p>Thoughtful details. Everyday icons.</p>
      <small>© {new Date().getFullYear()} Accessory Store</small>
    </footer>
  );
}
