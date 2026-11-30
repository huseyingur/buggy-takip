const TILES = [
  { key: "kullanimda", label: "Kullanımda", className: "bg-blue-700 text-white" },
  { key: "musait", label: "Müsait", className: "bg-emerald-700 text-white" },
  { key: "sarjda", label: "Şarjda", className: "bg-accent text-accent-ink" },
  { key: "arizali", label: "Arızalı", className: "bg-red-700 text-white" },
] as const;

export type TileKey = (typeof TILES)[number]["key"];

// Renkli durum sayaçları. Dokununca ilgili listeye gider.
export function StatusTiles({
  keys,
  counts,
  className = "",
  hrefFor = (key) => `#${key}`,
}: {
  keys?: TileKey[];
  counts: Partial<Record<TileKey, number>>;
  className?: string;
  hrefFor?: (key: TileKey) => string;
}) {
  return (
    <div className={`grid gap-2 ${className}`}>
      {TILES.filter((t) => !keys || keys.includes(t.key)).map((t) => (
        <a key={t.key} href={hrefFor(t.key)} className={`rounded-2xl px-3.5 py-3 !no-underline transition active:scale-[0.98] ${t.className}`}>
          <span className="num block text-3xl font-extrabold leading-tight">{counts[t.key] ?? 0}</span>
          <span className="block text-sm font-bold">{t.label}</span>
        </a>
      ))}
    </div>
  );
}
