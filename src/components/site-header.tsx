"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon, Logo } from "./icons";

const links = [["Try it", "/#try"], ["How stock works", "/#inventory"], ["Modules", "/#modules"], ["Roles", "/#roles"], ["FAQ", "/#faq"]];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="site-head" onKeyDown={(e) => e.key === "Escape" && setOpen(false)}>
      <div className="site-head-row">
        <Link href="/" aria-label="Maintara home" onClick={() => setOpen(false)}><Logo /></Link>
        <nav id="site-menu" aria-label="Main" className={open ? "open" : ""}>
          {links.map(([label, href]) => <Link key={href} href={href} onClick={() => setOpen(false)}>{label}</Link>)}
        </nav>
        <Link href="/signin" className="button">Sign in <Icon name="arrow" size={16} /></Link>
        <button type="button" className="menu-toggle" aria-expanded={open} aria-controls="site-menu" aria-label="Menu" onClick={() => setOpen(!open)}>
          <span /><span /><span />
        </button>
      </div>
    </header>
  );
}
