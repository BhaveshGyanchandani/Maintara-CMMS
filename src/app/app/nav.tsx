"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function Nav({ links }: { links: string[][] }) {
  const path = usePathname();
  return links.map(([href, label]) => {
    const current = href === "/app" ? path === href : path.startsWith(href);
    return (
      <Link key={href} href={href} className="nav" aria-current={current ? "page" : undefined}>{label}</Link>
    );
  });
}
