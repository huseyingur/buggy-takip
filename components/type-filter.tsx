import Link from "next/link";

const OPTIONS = [
  { key: "", label: "Tümü" },
  { key: "acik", label: "Açık" },
  { key: "kapali", label: "Kapalı" },
  { key: "bagaj", label: "Bagaj" },
] as const;

// Adres çubuğundan gelen ?tur= değerini doğrular (geçersizse "Tümü").
export function parseType(v: string | string[] | undefined): string {
  return typeof v === "string" && OPTIONS.some((o) => o.key === v) ? v : "";
}

// Buggy türüne göre süzme: sunucuda çalışır, yeniden yükleme gerektirmeyen bağlantılardır.
export function TypeFilter({ basePath, current }: { basePath: string; current: string }) {
  return (
    <nav aria-label="Buggy türüne göre süz" className="flex gap-2 overflow-x-auto [scrollbar-width:none]">
      {OPTIONS.map((o) => {
        const active = o.key === current;
        return (
          <Link
            key={o.key || "tumu"}
            href={o.key ? `${basePath}?tur=${o.key}` : basePath}
            aria-current={active ? "true" : undefined}
            className={`inline-flex min-h-10 items-center whitespace-nowrap rounded-full border px-4 text-sm font-medium transition ${
              active
                ? "border-sky-700 bg-sky-700 text-white shadow-sm"
                : "border-slate-300 bg-white text-slate-700 hover:border-slate-400 hover:bg-slate-50"
            }`}
          >
            {o.label}
          </Link>
        );
      })}
    </nav>
  );
}
