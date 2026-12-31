"use client";

import { startTransition, useActionState, useEffect, useRef } from "react";

export type Result = { error?: string; link?: string; ok?: number };
type Action = (previous: Result, data: FormData) => Promise<Result>;

/** A form for a server action that shows errors and keeps what was typed when one occurs. */
export function ActionForm({ action, className, reset, children }: {
  action: Action; className?: string; reset?: boolean; children: React.ReactNode;
}) {
  const [result, run, pending] = useActionState(action, {});
  const form = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (reset && result.ok) form.current?.reset();
  }, [reset, result]);

  return (
    <form
      ref={form}
      className={className}
      aria-busy={pending}
      onSubmit={(event) => {
        event.preventDefault();
        if (pending) return;
        const data = new FormData(event.currentTarget, (event.nativeEvent as SubmitEvent).submitter);
        startTransition(() => run(data));
      }}
    >
      {children}
      {result.error && <p role="alert" className="error">{result.error}</p>}
      {result.link && (
        <p role="status" className="link-result">
          Copy this link and send it to the person. It is shown only once.
          <input readOnly value={result.link} aria-label="One-time link" onFocus={(e) => e.target.select()} />
        </p>
      )}
    </form>
  );
}
