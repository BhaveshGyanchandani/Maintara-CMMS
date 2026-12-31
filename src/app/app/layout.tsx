import type { Metadata } from "next";
import Link from "next/link";
import { Logo, type IconName } from "@/components/icons";
import { can } from "@/lib/permissions";
import { requireMember } from "@/lib/session";
import { signOut } from "./actions";
import { Nav } from "./nav";

export const metadata: Metadata = { title: "App" };

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { actor, name, organisation } = await requireMember();
  const links: [string, string, IconName][] = [
    ["/app", "Dashboard", "dashboard"],
    ["/app/work-orders", "Work orders", "order"],
    ["/app/assets", "Assets", "asset"],
    ["/app/maintenance", "Maintenance", "calendar"],
    ["/app/inventory", "Spare parts", "parts"],
  ];
  if (can(actor.role, "users.manage")) links.push(["/app/users", "Users", "users"]);
  return (
    <div className="shell">
      <nav className="sidebar" aria-label="App">
        <Link href="/app" className="brand" aria-label="Dashboard"><Logo /></Link>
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
