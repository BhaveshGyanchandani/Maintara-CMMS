import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";

export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      <div className="auth-page">
        <aside className="auth-side">
          <h2>Every job, machine and spare part on one record.</h2>
          <p>Accounts are by invitation.</p>
        </aside>
        <main className="auth">{children}</main>
      </div>
      <SiteFooter />
    </>
  );
}
