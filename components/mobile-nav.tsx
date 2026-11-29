"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { NavLinks, type NavItem } from "@/components/nav-links";

// Telefonda: üstte ince çubuk + soldan açılan menü çekmecesi. Masaüstünde gizlenir.
export function MobileNav({ items, name, role, footer }: { items: NavItem[]; name: string; role: string; footer: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  // Sayfa değişince menü kapanır (geri tuşu dahil).
  const [prevPath, setPrevPath] = useState(pathname);
  if (prevPath !== pathname) {
    setPrevPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);

  return (
    <div className="lg:hidden print:hidden">
      <header className="sticky top-0 z-20 flex items-center gap-3 bg-brand px-3 py-2 text-white shadow-md">
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Menüyü aç"
          aria-expanded={open}
          aria-controls="mobil-menu"
          className="btn -ml-1 h-11 w-11 !px-0 text-white hover:bg-white/15"
        >
          <svg aria-hidden viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className="h-5 w-5">
            <path d="M3.5 6h13M3.5 10h13M3.5 14h13" />
          </svg>
        </button>
        <Image src="/mark.png" alt="" width={326} height={317} className="h-9 w-9 rounded-lg bg-white object-contain p-1" />
        <p className="text-base font-extrabold">Buggy Takip</p>
      </header>

      <div className={`fixed inset-0 z-30 ${open ? "" : "pointer-events-none"}`} aria-hidden={!open}>
        <div
          onClick={() => setOpen(false)}
          className={`absolute inset-0 bg-slate-900/40 transition-opacity duration-200 ${open ? "opacity-100" : "opacity-0"}`}
        />
        <aside
          id="mobil-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Menü"
          className={`absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col bg-white shadow-xl transition-transform duration-200 ease-out ${open ? "translate-x-0" : "-translate-x-full"}`}
        >
          <div className="flex items-center justify-between gap-2 border-b border-slate-100 px-4 py-3">
            <div className="flex items-center gap-3">
              <Image src="/mark.png" alt="" width={326} height={317} className="h-9 w-auto" />
              <div className="leading-tight">
                <p className="text-sm font-semibold text-slate-900">Buggy Takip</p>
                <p className="text-xs text-slate-500">Grand Sapphire</p>
              </div>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Menüyü kapat" className="btn btn-ghost h-11 w-11 !px-0">
              <svg aria-hidden viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className="h-5 w-5">
                <path d="M5 5l10 10M15 5 5 15" />
              </svg>
            </button>
          </div>
          <div className="flex-1 overflow-y-auto px-3 py-4">
            <NavLinks items={items} onNavigate={() => setOpen(false)} />
          </div>
          <div className="border-t border-slate-100 p-3">
            <p className="truncate px-1 text-sm font-semibold text-slate-900">{name}</p>
            <p className="mb-2 px-1 text-xs text-slate-500">{role}</p>
            {footer}
          </div>
        </aside>
      </div>
    </div>
  );
}
