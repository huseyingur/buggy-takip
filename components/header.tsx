import Image from "next/image";
import { logout } from "@/app/giris/actions";
import { NavLinks, type NavItem } from "@/components/nav-links";
import type { Profile } from "@/lib/auth";

const roleLabel = {
  admin: "Admin",
  supervisor: "Supervisor",
  driver: "Şoför",
  reception: "Resepsiyon",
} as const;

const staffItems: NavItem[] = [
  { href: "/panel", label: "Panel" },
  { href: "/panel/ariza", label: "Arıza/Kaza" },
  { href: "/sofor/ariza", label: "Arıza/Kaza Gir" },
  { href: "/panel/cagrilar", label: "Çağrılar" },
  { href: "/panel/gecmis", label: "Geçmiş" },
];

const adminItems: NavItem[] = [
  { href: "/panel/buggyler", label: "Buggyler" },
  { href: "/panel/depolama", label: "Depolama" },
  { href: "/panel/cagri-ayarlari", label: "Çağrı Ayarları" },
  { href: "/panel/kullanicilar", label: "Kullanıcılar" },
];

const receptionItems: NavItem[] = [{ href: "/cagri", label: "Buggy Çağır" }];

export function Header({ profile }: { profile: Profile }) {
  const items =
    profile.role === "admin"
      ? [...staffItems, ...adminItems]
      : profile.role === "supervisor"
        ? staffItems
        : profile.role === "reception"
          ? receptionItems
          : [];

  return (
    <header className="sticky top-0 z-10 border-b border-slate-200/80 bg-white/90 backdrop-blur supports-[backdrop-filter]:bg-white/80">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-2.5">
        <div className="flex min-w-0 items-center gap-3">
          <Image src="/mark.png" alt="" width={326} height={317} className="h-9 w-auto shrink-0" />
          <div className="min-w-0 leading-tight">
            <p className="truncate text-sm font-semibold text-slate-900">{profile.full_name}</p>
            <p className="text-xs text-slate-500">{roleLabel[profile.role]}</p>
          </div>
        </div>

        <form action={logout}>
          <button type="submit" className="btn btn-ghost btn-sm gap-1.5 text-slate-600">
            <svg aria-hidden viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
              <path d="M8 3.5H5.5A1.5 1.5 0 0 0 4 5v10a1.5 1.5 0 0 0 1.5 1.5H8M12.5 6.5 16 10l-3.5 3.5M16 10H8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Çıkış
          </button>
        </form>
      </div>

      {items.length > 0 && <NavLinks items={items} />}
    </header>
  );
}
