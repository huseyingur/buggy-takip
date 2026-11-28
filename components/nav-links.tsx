"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

export type NavItem = { href: string; label: string };

// Üst menü: bulunulan sayfa alt çizgiyle vurgulanır ve ekran okuyuculara bildirilir.
export function NavLinks({ items }: { items: NavItem[] }) {
  const pathname = usePathname();
  const navRef = useRef<HTMLElement>(null);

  // Dar ekranda menü kaydırılabilir; bulunulan sekme görünür kalsın.
  useEffect(() => {
    navRef.current?.querySelector("[aria-current]")?.scrollIntoView({ inline: "center", block: "nearest" });
  }, [pathname]);

  return (
    <nav
      ref={navRef}
      aria-label="Ana menü"
      className="mx-auto flex max-w-5xl gap-1 overflow-x-auto px-3 text-sm [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      {items.map((item) => {
        const active =
          item.href === "/panel" ? pathname === "/panel" : pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`relative inline-flex min-h-11 items-center whitespace-nowrap px-3 font-medium transition-colors ${
              active
                ? "text-sky-800 after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:rounded-full after:bg-sky-700"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
