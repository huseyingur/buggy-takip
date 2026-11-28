"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NavIcon } from "@/components/nav-icons";

export type NavItem = { href: string; label: string; group?: string };

// Dikey menü: sol kenarda (masaüstü) ve açılır çekmecede (telefon) aynı liste kullanılır.
export function NavLinks({ items, onNavigate }: { items: NavItem[]; onNavigate?: () => void }) {
  const pathname = usePathname();
  const groups = [...new Set(items.map((i) => i.group ?? ""))];

  return (
    <nav aria-label="Ana menü" className="space-y-5">
      {groups.map((group) => (
        <div key={group || "main"}>
          {group && <p className="eyebrow mb-1.5 px-3">{group}</p>}
          <ul className="space-y-0.5">
            {items
              .filter((i) => (i.group ?? "") === group)
              .map((item) => {
                const active =
                  item.href === "/panel"
                    ? pathname === "/panel"
                    : pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      aria-current={active ? "page" : undefined}
                      className={`flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors ${
                        active
                          ? "bg-sky-50 text-sky-800 ring-1 ring-inset ring-sky-100"
                          : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                      }`}
                    >
                      <NavIcon href={item.href} className={`h-[18px] w-[18px] shrink-0 ${active ? "text-sky-700" : "text-slate-400"}`} />
                      {item.label}
                    </Link>
                  </li>
                );
              })}
          </ul>
        </div>
      ))}
    </nav>
  );
}
