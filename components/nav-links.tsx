"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

export type NavItem = { href: string; label: string };

// Üst menü: bulunulan sayfa vurgulanır ve ekran okuyuculara bildirilir.
export function NavLinks({ items }: { items: NavItem[] }) {
  const pathname = usePathname();
  const navRef = useRef<HTMLElement>(null);

  // Dar ekranda menü kaydırılabilir; bulunulan sekme görünür kalsın.
  useEffect(() => {
    navRef.current?.querySelector("[aria-current]")?.scrollIntoView({ inline: "center", block: "nearest" });
  }, [pathname]);

  return (
    <nav ref={navRef} aria-label="Ana menü" className="mx-auto flex max-w-5xl gap-1 overflow-x-auto px-3 pb-2 text-sm">
      {items.map((item) => {
        const active =
          item.href === "/panel" ? pathname === "/panel" : pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`inline-flex min-h-10 items-center whitespace-nowrap rounded-lg px-3 font-medium ${
              active ? "bg-sky-100 text-sky-900" : "text-slate-700 hover:bg-slate-100"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
