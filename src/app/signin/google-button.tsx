"use client";

import { createAuthClient } from "better-auth/react";
import { useState } from "react";

const client = createAuthClient();

export function GoogleButton() {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  async function start() {
    setBusy(true);
    setFailed(false);
    const result = await client.signIn.social({ provider: "google", callbackURL: "/app", errorCallbackURL: "/signin" });
    if (result.error) {
      setFailed(true);
      setBusy(false);
    }
  }

  return (
    <>
      <p className="or">or</p>
      <button type="button" className="secondary google" disabled={busy} onClick={start}>
        <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
          <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.3l7.9 6.1C12.4 13.7 17.7 9.5 24 9.5z" />
          <path fill="#4285F4" d="M47 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.9c-.6 3-2.3 5.5-4.8 7.200l7.7 6c4.5-4.2 7.200-10.4 7.200-17.700z" />
          <path fill="#FBBC05" d="M10.5 28.6c-.5-1.4-.8-3-.8-4.600s.3-3.2.8-4.600l-7.900-6.100C.9 16.500 0 20.100 0 24s.9 7.500 2.600 10.700l7.900-6.100z" />
          <path fill="#34A853" d="M24 48c6.500 0 11.900-2.100 15.900-5.800l-7.700-6c-2.100 1.400-4.900 2.300-8.200 2.300-6.3 0-11.600-4.2-13.500-9.900l-7.900 6.100C6.500 42.600 14.6 48 24 48z" />
        </svg>
        Continue with Google
      </button>
      {failed && <p role="alert" className="error">Google sign-in could not start. Try again.</p>}
    </>
  );
}
