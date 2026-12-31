"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "@/components/icons";

export function Nav({ links }: { links: [string, string, IconName][] }) {
  const path = usePathname();
  return links.map(([href, label, icon]) => {
    const current = href === "/app" ? path === href : path.startsWith(href);
    return (
      <Link key={href} href={href} className="nav" aria-current={current ? "page" : undefined}><Icon name={icon} />{label}</Link>
    );
  });
}
