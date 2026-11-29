import Image from "next/image";
import { logout } from "@/app/giris/actions";
import { MobileNav } from "@/components/mobile-nav";
import { NavLinks, type NavItem } from "@/components/nav-links";
import type { Profile } from "@/lib/auth";

const roleLabel = {
  admin: "Admin",
  supervisor: "Supervisor",
  driver: "Şoför",
  reception: "Resepsiyon",
} as const;

const staffItems: NavItem[] = [
  { href: "/panel", label: "Panel", group: "Operasyon" },
  { href: "/panel/ariza", label: "Arıza/Kaza", group: "Operasyon" },
  { href: "/sofor/ariza", label: "Arıza/Kaza Gir", group: "Operasyon" },
  { href: "/panel/cagrilar", label: "Çağrılar", group: "Operasyon" },
  { href: "/panel/gecmis", label: "Geçmiş", group: "Operasyon" },
];

const adminItems: NavItem[] = [
  { href: "/panel/buggyler", label: "Buggyler", group: "Yönetim" },
  { href: "/panel/depolama", label: "Depolama", group: "Yönetim" },
  { href: "/panel/cagri-ayarlari", label: "Çağrı Ayarları", group: "Yönetim" },
  { href: "/panel/kullanicilar", label: "Kullanıcılar", group: "Yönetim" },
];

function LogoutButton({ block = false, onDark = false }: { block?: boolean; onDark?: boolean }) {
  return (
    <form action={logout}>
      <button type="submit" className={`btn btn-ghost btn-sm gap-2 ${onDark ? "text-white hover:!bg-white/15" : "text-slate-600"} ${block ? "w-full justify-start" : ""}`}>
        <svg aria-hidden viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
          <path d="M8 3.5H5.5A1.5 1.5 0 0 0 4 5v10a1.5 1.5 0 0 0 1.5 1.5H8M12.5 6.5 16 10l-3.5 3.5M16 10H8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Çıkış
      </button>
    </form>
  );
}

export function Header({ profile }: { profile: Profile }) {
  const items = profile.role === "admin" ? [...staffItems, ...adminItems] : profile.role === "supervisor" ? staffItems : [];

  // Menüsü olan roller (supervisor, admin): masaüstünde sabit sol menü, telefonda çekmece.
  if (items.length > 0) {
    return (
      <>
        <aside className="app-sidebar fixed inset-y-0 left-0 z-20 hidden w-64 flex-col border-r border-slate-200/80 bg-white lg:flex print:hidden">
          <div className="flex items-center gap-3 px-5 py-5">
            <Image src="/mark.png" alt="" width={326} height={317} className="h-10 w-auto" />
            <div className="leading-tight">
              <p className="text-sm font-semibold text-slate-900">Buggy Takip</p>
              <p className="text-xs text-slate-500">Grand Sapphire</p>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto px-3 pb-4">
            <NavLinks items={items} />
          </div>
          <div className="border-t border-slate-100 p-3">
            <p className="truncate px-1 text-sm font-semibold text-slate-900">{profile.full_name}</p>
            <p className="mb-2 px-1 text-xs text-slate-500">{roleLabel[profile.role]}</p>
            <LogoutButton block />
          </div>
        </aside>
        <MobileNav items={items} name={profile.full_name} role={roleLabel[profile.role]} footer={<LogoutButton block />} />
      </>
    );
  }

  // Şoför ve resepsiyon: menü yok, yalnızca ince üst çubuk.
  return (
    <header className="sticky top-0 z-10 rounded-b-3xl bg-brand text-white shadow-md">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
        <div className="flex min-w-0 items-center gap-3">
          <Image src="/mark.png" alt="" width={326} height={317} className="h-11 w-11 shrink-0 rounded-xl bg-white object-contain p-1" />
          <div className="min-w-0 leading-tight">
            <p className="truncate text-base font-extrabold">{profile.full_name}</p>
            <p className="text-xs font-semibold text-brand-soft">{roleLabel[profile.role]}</p>
          </div>
        </div>
        <LogoutButton onDark />
      </div>
    </header>
  );
}
