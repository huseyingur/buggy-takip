import Link from "next/link";
import { logout } from "@/app/giris/actions";
import type { Profile } from "@/lib/auth";

const roleLabel = {
  admin: "Admin",
  supervisor: "Supervisor",
  driver: "Şoför",
} as const;

export function Header({ profile }: { profile: Profile }) {
  return (
    <header className="sticky top-0 z-10 border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{profile.full_name}</p>
          <p className="text-xs text-slate-500">{roleLabel[profile.role]}</p>
        </div>

        <nav className="flex items-center gap-4 text-sm">
          {profile.role !== "driver" && (
            <Link href="/panel" className="font-medium text-sky-700">
              Panel
            </Link>
          )}
          {profile.role === "admin" && (
            <Link href="/panel/kullanicilar" className="font-medium text-sky-700">
              Kullanıcılar
            </Link>
          )}
          <form action={logout}>
            <button type="submit" className="font-medium text-slate-600 hover:text-slate-900">
              Çıkış
            </button>
          </form>
        </nav>
      </div>
    </header>
  );
}
