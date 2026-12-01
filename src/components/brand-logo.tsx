import Link from "next/link";

export function BrandLogo() {
  return (
    <Link href="/" className="brand" aria-label="Accessories Store home">
      <span className="brand-mark" aria-hidden="true">AS</span>
      <span className="brand-copy">
        <strong>Accessories</strong>
        <small>STORE</small>
      </span>
    </Link>
  );
}
