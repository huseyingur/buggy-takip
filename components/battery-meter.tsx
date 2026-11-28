// Şarj yüzdesini küçük bir çubukla gösterir. Renk eşikleri: %30 altı kırmızı, %60 altı sarı, üstü yeşil.
export function BatteryMeter({ pct, className = "" }: { pct: number | null | undefined; className?: string }) {
  if (pct === null || pct === undefined) return null;
  const v = Math.max(0, Math.min(100, pct));
  const tone = v < 30 ? "bg-red-500" : v < 60 ? "bg-amber-500" : "bg-emerald-500";
  return (
    <span
      role="img"
      aria-label={`Şarj yüzde ${v}`}
      className={`block h-1.5 w-full overflow-hidden rounded-full bg-slate-200 ${className}`}
    >
      <span className={`block h-full rounded-full ${tone}`} style={{ width: `${v}%` }} />
    </span>
  );
}
