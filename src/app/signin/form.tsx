"use client";

import { createAuthClient } from "better-auth/react";
import { useState } from "react";

const client = createAuthClient();

export function SignInForm() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    // Goes through /api/auth, where Better Auth rate-limits repeated attempts in production.
    const result = await client.signIn.email({ email: String(data.get("email")), password: String(data.get("password")) });
    if (result.error) {
      setError(result.error.status === 429 ? "Too many attempts. Wait a moment and try again." : "Email or password is incorrect.");
      setBusy(false);
    } else {
      // A full load, so nothing cached from a previous user is reused.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign("/app");
    }
  }

  return (
    // method="post" keeps the password out of the URL if the script has not loaded yet.
    <form method="post" className="card stack" onSubmit={submit}>
      <label>Email<input name="email" type="email" required autoComplete="username" /></label>
      <label>Password<input name="password" type="password" required autoComplete="current-password" /></label>
      <button type="submit" disabled={busy}>Sign in</button>
      {error && <p role="alert" className="error">{error}</p>}
    </form>
  );
}
