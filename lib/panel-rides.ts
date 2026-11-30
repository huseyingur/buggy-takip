// Panelin "Çağrılar" sekmesi için ride_board() satırlarını gruplar.
import type { RideRow, RideStatus } from "./rides";

export type BoardRide = {
  id: string;
  status: RideStatus;
  stop_name: string;
  passengers: number;
  has_luggage: boolean;
  note: string | null;
  created_at: string;
  assigned_at: string | null;
  accepted_at: string | null;
  picked_up_at: string | null;
  completed_at: string | null;
  cancelled_at: string | null;
  cancel_reason: string | null;
  driver_name: string | null;
  buggy_code: string | null;
  created_by_name: string | null;
};

// ride_board() tek bir şoför adı döndürür: kabul eden, yoksa atanan.
export function toRideRow(r: BoardRide): RideRow {
  const { driver_name, ...rest } = r;
  return {
    ...rest,
    assigned_to: null,
    assigned_name: driver_name,
    assigned_by_name: null,
    accepted_name: r.accepted_at ? driver_name : null,
  };
}

export const RIDE_LISTS = ["bekleyen", "kabul", "acilan", "kapanan"] as const;
export type RideList = (typeof RIDE_LISTS)[number];

export function parseRideList(v: string | string[] | undefined): RideList {
  return RIDE_LISTS.find((k) => k === v) ?? "bekleyen";
}

// from/to: bugünün Kıbrıs saatiyle başlangıç ve bitişi (dayRange).
// Bekleyen ve kabul edilen çağrılar hangi gün açılmış olursa olsun listelenir.
export function groupRides<T extends RideRow>(rides: T[], day: { from: string; to: string }): Record<RideList, T[]> {
  const from = Date.parse(day.from);
  const to = Date.parse(day.to);
  const today = (iso: string | null) => iso !== null && Date.parse(iso) >= from && Date.parse(iso) < to;
  const time = (iso: string | null) => (iso ? Date.parse(iso) : 0);
  const closedAt = (r: T) => r.completed_at ?? r.cancelled_at;
  const oldestFirst = (a: T, b: T) => time(a.created_at) - time(b.created_at);

  return {
    bekleyen: rides.filter((r) => r.status === "bekliyor" || r.status === "atandi").sort(oldestFirst),
    kabul: rides.filter((r) => r.status === "kabul" || r.status === "alindi").sort(oldestFirst),
    acilan: rides.filter((r) => today(r.created_at)).sort((a, b) => oldestFirst(b, a)),
    kapanan: rides
      .filter((r) => (r.status === "tamamlandi" || r.status === "iptal") && today(closedAt(r)))
      .sort((a, b) => time(closedAt(b)) - time(closedAt(a))),
  };
}
