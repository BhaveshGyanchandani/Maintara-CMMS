import type { Metadata } from "next";
import { AuthShell } from "@/components/auth-shell";
import { SignInForm } from "./form";

export const metadata: Metadata = { title: "Sign in" };

export default function SignIn() {
  return (
    <AuthShell>
      <h1>Sign in</h1>
      <SignInForm />
      <p className="empty">No account or forgot your password? Ask your administrator for a link.</p>
    </AuthShell>
  );
}
