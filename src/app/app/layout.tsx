import type { Metadata } from "next";
import Link from "next/link";
import { can } from "@/lib/permissions";
import { requireMember } from "@/lib/session";
import { signOut } from "./actions";
import { Nav } from "./nav";

export const metadata: Metadata = { title: "App" };

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { actor, name, organisation } = await requireMember();
  const links = [
    ["/app", "Dashboard"],
    ["/app/work-orders", "Work orders"],
    ["/app/assets", "Assets"],
    ["/app/maintenance", "Maintenance"],
    ["/app/inventory", "Spare parts"],
    ...(can(actor.role, "users.manage") ? [["/app/users", "Users"]] : []),
  ];
  return (
    <div className="shell">
      <nav className="sidebar" aria-label="App">
        <Link href="/app" className="brand">Maintara</Link>
        <Nav links={links} />
        <form action={signOut} className="who">
          <span>{name} · {actor.role}<br />{organisation.name}</span>
          <button type="submit">Sign out</button>
        </form>
      </nav>
      <main className="content">{children}</main>
    </div>
  );
}
