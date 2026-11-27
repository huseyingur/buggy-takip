const TZ = "Europe/Istanbul";

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return "-";
  return new Date(iso).toLocaleString("tr-TR", {
    timeZone: TZ,
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatTime(iso: string | null | undefined): string {
  if (!iso) return "-";
  return new Date(iso).toLocaleTimeString("tr-TR", {
    timeZone: TZ,
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function hoursSince(iso: string): number {
  return (Date.now() - new Date(iso).getTime()) / 3_600_000;
}

export function formatDuration(hours: number): string {
  const totalMin = Math.max(0, Math.round(hours * 60));
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return h === 0 ? `${m} dk` : `${h} sa ${m} dk`;
}

export function formatMoney(amount: number, currency = "TRY"): string {
  return new Intl.NumberFormat("tr-TR", { style: "currency", currency }).format(amount);
}

// "2026-11-19" gününün Türkiye saatiyle başlangıç ve bitiş anı.
export function dayRange(day: string): { from: string; to: string } | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return null;
  const from = new Date(`${day}T00:00:00+03:00`);
  if (Number.isNaN(from.getTime())) return null;
  const to = new Date(from.getTime() + 24 * 3_600_000);
  return { from: from.toISOString(), to: to.toISOString() };
}

// n gün önceki zaman (ISO). Sunucu tarafında sorgu filtresi için.
export function daysAgoIso(days: number): string {
  return new Date(Date.now() - days * 86_400_000).toISOString();
}

// Şarj yüzdesine göre yazı rengi: düşük şarj dikkat çeksin.
export function batteryTone(pct: number | null | undefined): string {
  if (pct === null || pct === undefined) return "text-slate-600";
  if (pct < 30) return "text-red-700 font-semibold";
  if (pct < 60) return "text-amber-700 font-medium";
  return "text-emerald-800 font-medium";
}

// n dakika önceki zaman (ISO).
export function minutesAgoIso(minutes: number): string {
  return new Date(Date.now() - minutes * 60_000).toISOString();
}
