import type { Metadata } from "next";
import Link from "next/link";
import { SignInForm } from "./form";

export const metadata: Metadata = { title: "Sign in" };

export default function SignIn() {
  return (
    <main className="auth">
      <Link href="/" className="brand">Maintara</Link>
      <h1>Sign in</h1>
      <SignInForm />
      <p className="empty">No account or forgot your password? Ask your administrator for a link.</p>
    </main>
  );
}
