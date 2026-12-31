import type { Metadata } from "next";
import { AuthShell } from "@/components/auth-shell";
import { google } from "@/lib/google";
import { SignInForm } from "./form";
import { GoogleButton } from "./google-button";

export const metadata: Metadata = { title: "Sign in" };

export default async function SignIn({ searchParams }: PageProps<"/signin">) {
  // Google sends people back here with ?error= when it will not sign them in.
  const { error } = await searchParams;
  return (
    <AuthShell>
      <h1>Sign in</h1>
      {error && <p role="alert" className="error">That Google account could not sign in. Use the email address your invitation was sent to, or ask your administrator.</p>}
      <SignInForm />
      {google && <GoogleButton />}
      <p className="empty">No account or forgot your password? Ask your administrator for a link.</p>
    </AuthShell>
  );
}
