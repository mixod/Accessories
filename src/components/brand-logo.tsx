import Link from "next/link";

export function BrandLogo() {
  return (
    <Link href="/" className="brand" aria-label="Accessory Store home">
      <span className="brand-mark" aria-hidden="true">AS</span>
      <span className="brand-copy">
        <strong>Accessory</strong>
        <small>STORE</small>
      </span>
    </Link>
  );
}
