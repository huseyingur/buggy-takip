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
export function TypeFilter({ basePath, current, status = "" }: { basePath: string; current: string; status?: string }) {
  // Seçili durum süzgeci tür değişince korunur.
  const href = (tur: string) => {
    const query = new URLSearchParams();
    if (tur) query.set("tur", tur);
    if (status) query.set("durum", status);
    return query.size ? `${basePath}?${query}` : basePath;
  };
  return (
    <nav aria-label="Buggy türüne göre süz" className="flex gap-2 overflow-x-auto [scrollbar-width:none]">
      {OPTIONS.map((o) => {
        const active = o.key === current;
        return (
          <Link
            key={o.key || "tumu"}
            href={href(o.key)}
            aria-current={active ? "true" : undefined}
            className={`inline-flex min-h-11 items-center whitespace-nowrap rounded-full border-2 px-4 text-sm font-bold transition ${
              active
                ? "border-brand bg-brand text-white shadow-sm"
                : "border-white bg-white text-slate-700 hover:border-sky-300"
            }`}
          >
            {o.label}
          </Link>
        );
      })}
    </nav>
  );
}
