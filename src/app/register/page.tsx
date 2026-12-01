import { Suspense } from "react";
import { AuthForm } from "@/components/auth-form";

export const dynamic = "force-dynamic";
export default function RegisterPage() {
  return <main className="auth-shell"><Suspense fallback={<p>Loading…</p>}><AuthForm mode="register" /></Suspense></main>;
}
