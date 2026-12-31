import Link from "next/link";
import { Logo } from "./icons";

export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="auth-page">
      <aside className="auth-side">
        <Link href="/" aria-label="Maintara home"><Logo /></Link>
        <h2>Every job, machine and spare part on one record.</h2>
        <p>Accounts are by invitation.</p>
      </aside>
      <main className="auth">{children}</main>
    </div>
  );
}
