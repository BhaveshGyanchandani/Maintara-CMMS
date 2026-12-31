import Link from "next/link";
import { Logo } from "./icons";

const columns: [string, [string, string][]][] = [
  ["Product", [["Try the stockroom", "/#try"], ["How stock works", "/#inventory"], ["Reorder calculator", "/#reorder"]]],
  ["Modules", [["Work orders", "/#modules"], ["Assets", "/#modules"], ["Preventive maintenance", "/#modules"], ["Inventory", "/#modules"]]],
  ["Help", [["Sign in", "/signin"], ["Roles and access", "/#roles"], ["Questions", "/#faq"]]],
];

export function SiteFooter() {
  return (
    <footer className="site-foot">
      <div className="site-foot-grid">
        <div>
          <Logo />
          <p>Maintenance and inventory for one business, with accounts by invitation.</p>
        </div>
        {columns.map(([title, items]) => (
          <nav key={title} aria-label={title}>
            <h2>{title}</h2>
            {items.map(([label, href]) => <Link key={label} href={href}>{label}</Link>)}
          </nav>
        ))}
      </div>
      <p className="site-foot-note">© {new Date().getFullYear()} Maintara. All rights reserved.</p>
    </footer>
  );
}
