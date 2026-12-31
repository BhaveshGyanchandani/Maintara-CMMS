import type { Metadata } from "next";
import { ActionForm } from "@/components/action-form";
import { AuthShell } from "@/components/auth-shell";
import { findInvite } from "@/lib/service/accounts";
import { accept } from "./actions";

export const metadata: Metadata = { title: "Set your password", referrer: "no-referrer" };

export default async function Invite({ params }: PageProps<"/invite/[token]">) {
  const { token } = await params;
  const found = await findInvite(token);
  if (!found) {
    return (
      <AuthShell>
        <h1>Link not valid</h1>
        <p>It has expired or has already been used. Ask your administrator for a new one.</p>
      </AuthShell>
    );
  }
  return (
    <AuthShell>
      <h1>{found.kind === "invite" ? "Create your account" : "Set a new password"}</h1>
      <p className="empty">{found.email}</p>
      <ActionForm action={accept} className="card stack">
        <input type="hidden" name="token" value={token} />
        {found.kind === "invite" && <label>Your name<input name="name" required maxLength={120} autoComplete="name" /></label>}
        <label>Password (10 characters or more)
          <input name="password" type="password" required minLength={10} maxLength={128} autoComplete="new-password" />
        </label>
        <button type="submit">Save and sign in</button>
      </ActionForm>
    </AuthShell>
  );
}
