import Image from "next/image";
import { logout } from "@/app/giris/actions";
import { NavLinks, type NavItem } from "@/components/nav-links";
import type { Profile } from "@/lib/auth";

const roleLabel = {
  admin: "Admin",
  supervisor: "Supervisor",
  driver: "Şoför",
} as const;

const staffItems: NavItem[] = [
  { href: "/panel", label: "Panel" },
  { href: "/panel/ariza", label: "Arıza/Kaza" },
  { href: "/sofor/ariza", label: "Arıza/Kaza Gir" },
  { href: "/panel/gecmis", label: "Geçmiş" },
];

const adminItems: NavItem[] = [
  { href: "/panel/buggyler", label: "Buggyler" },
  { href: "/panel/depolama", label: "Depolama" },
  { href: "/panel/kullanicilar", label: "Kullanıcılar" },
];

export function Header({ profile }: { profile: Profile }) {
  const isStaff = profile.role !== "driver";
  const items = profile.role === "admin" ? [...staffItems, ...adminItems] : staffItems;

  return (
    <header className="sticky top-0 z-10 border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-2.5">
        <div className="flex min-w-0 items-center gap-3">
          <Image src="/mark.png" alt="" width={326} height={317} className="h-9 w-auto shrink-0" />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{profile.full_name}</p>
            <p className="text-xs text-slate-600">{roleLabel[profile.role]}</p>
          </div>
        </div>

        <form action={logout}>
          <button
            type="submit"
            className="min-h-10 rounded-lg px-3 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            Çıkış
          </button>
        </form>
      </div>

      {isStaff && <NavLinks items={items} />}
    </header>
  );
}
