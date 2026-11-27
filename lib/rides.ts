import { formatDuration } from "@/lib/format";

export type RideStatus = "bekliyor" | "atandi" | "kabul" | "alindi" | "tamamlandi" | "iptal";

export const RIDE_STATUS_LABEL: Record<RideStatus, string> = {
  bekliyor: "Şoför bekleniyor",
  atandi: "Şoföre atandı",
  kabul: "Şoför yolda",
  alindi: "Misafir alındı",
  tamamlandi: "Tamamlandı",
  iptal: "İptal edildi",
};

export const RIDE_STATUS_STYLE: Record<RideStatus, string> = {
  bekliyor: "bg-red-100 text-red-800",
  atandi: "bg-amber-100 text-amber-800",
  kabul: "bg-sky-100 text-sky-800",
  alindi: "bg-teal-100 text-teal-800",
  tamamlandi: "bg-emerald-100 text-emerald-800",
  iptal: "bg-slate-200 text-slate-700",
};

export const ACTIVE_RIDE_STATUSES: RideStatus[] = ["bekliyor", "atandi", "kabul", "alindi"];

// ride_list() fonksiyonunun döndürdüğü satır.
export type RideRow = {
  id: string;
  status: RideStatus;
  stop_name: string;
  passengers: number;
  has_luggage: boolean;
  note: string | null;
  created_at: string;
  created_by_name: string | null;
  assigned_to: string | null;
  assigned_name: string | null;
  assigned_by_name: string | null;
  accepted_name: string | null;
  buggy_code: string | null;
  assigned_at: string | null;
  accepted_at: string | null;
  picked_up_at: string | null;
  completed_at: string | null;
  cancelled_at: string | null;
  cancel_reason: string | null;
};

export const DISPATCH_MODES = [
  {
    key: "hepsine",
    label: "Hepsine gider, ilk kabul eden alır",
    desc: "Buggy'si olan ve boşta olan tüm şoförlerin ekranına düşer; ilk 'Kabul et' diyen çağrıyı alır.",
  },
  {
    key: "otomatik",
    label: "Sistem otomatik atar",
    desc: "En uzun süredir boşta bekleyen şoföre atanır. Şoför yanıt vermezse veya reddederse sıradaki şoföre geçer.",
  },
  {
    key: "supervisor",
    label: "Supervisor atar",
    desc: "Çağrı yalnızca supervisor ekranına düşer; supervisor bir şoför seçip atar.",
  },
] as const;

export function dispatchLabel(mode: string | null | undefined): string {
  return DISPATCH_MODES.find((m) => m.key === mode)?.label ?? "Hepsine gider, ilk kabul eden alır";
}

// İki zaman arasındaki dakika farkı (biri yoksa null).
export function diffMin(from: string | null, to: string | null): number | null {
  if (!from || !to) return null;
  return Math.max(0, (new Date(to).getTime() - new Date(from).getTime()) / 60_000);
}

export function formatMin(min: number | null): string {
  return min === null ? "-" : formatDuration(min / 60);
}
