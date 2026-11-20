import Link from "next/link";
import { logout } from "@/app/giris/actions";
import type { Profile } from "@/lib/auth";

const roleLabel = {
  admin: "Admin",
  supervisor: "Supervisor",
  driver: "Şoför",
} as const;

const linkClass = "whitespace-nowrap font-medium text-sky-700 hover:text-sky-900";

export function Header({ profile }: { profile: Profile }) {
  const isStaff = profile.role !== "driver";

  return (
    <header className="sticky top-0 z-10 border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{profile.full_name}</p>
          <p className="text-xs text-slate-500">{roleLabel[profile.role]}</p>
        </div>

        <form action={logout}>
          <button type="submit" className="text-sm font-medium text-slate-600 hover:text-slate-900">
            Çıkış
          </button>
        </form>
      </div>

      {isStaff && (
        <nav className="mx-auto flex max-w-5xl gap-5 overflow-x-auto px-4 pb-2 text-sm">
          <Link href="/panel" className={linkClass}>Panel</Link>
          <Link href="/panel/ariza" className={linkClass}>Arıza/Kaza</Link>
          <Link href="/panel/gecmis" className={linkClass}>Geçmiş</Link>
          {profile.role === "admin" && (
            <>
              <Link href="/panel/buggyler" className={linkClass}>Buggyler</Link>
              <Link href="/panel/depolama" className={linkClass}>Depolama</Link>
              <Link href="/panel/kullanicilar" className={linkClass}>Kullanıcılar</Link>
            </>
          )}
        </nav>
      )}
    </header>
  );
}
