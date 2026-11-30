// Kuzey Kıbrıs saati: yazın UTC+3, kışın UTC+2.
export const TIME_ZONE = "Asia/Famagusta";

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return "-";
  return new Date(iso).toLocaleString("tr-TR", {
    timeZone: TIME_ZONE,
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
    timeZone: TIME_ZONE,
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

// Verilen anda Kıbrıs saatinin UTC'den farkı (ms).
function offsetAt(ms: number): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: TIME_ZONE,
    hourCycle: "h23",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
  }).formatToParts(new Date(ms));
  const get = (type: Intl.DateTimeFormatPartTypes) => Number(parts.find((p) => p.type === type)?.value);
  const local = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"), get("second"));
  return local - Math.floor(ms / 1000) * 1000;
}

// Kıbrıs'ta o günün 00:00 anı. utcMidnight: aynı tarihin UTC gece yarısı.
function localMidnight(utcMidnight: number): Date {
  const guess = utcMidnight - offsetAt(utcMidnight);
  return new Date(utcMidnight - offsetAt(guess));
}

// "2026-11-19" gününün Kıbrıs saatiyle başlangıç ve bitiş anı.
// Saat değişim günlerinde gün 23 veya 25 saat sürer.
export function dayRange(day: string): { from: string; to: string } | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return null;
  const start = new Date(`${day}T00:00:00Z`);
  // Olmayan tarihleri (ör. 30 Şubat) reddet.
  if (Number.isNaN(start.getTime()) || !start.toISOString().startsWith(day)) return null;
  const from = localMidnight(start.getTime());
  const to = localMidnight(start.getTime() + 86_400_000);
  return { from: from.toISOString(), to: to.toISOString() };
}

// Bir anın Kıbrıs'taki tarihi, "YYYY-AA-GG" olarak (varsayılan: bugün).
export function localDay(date: Date = new Date()): string {
  return date.toLocaleDateString("sv-SE", { timeZone: TIME_ZONE });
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
