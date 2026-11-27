import { formatDuration, formatTime, hoursSince } from "@/lib/format";
import {
  ACTIVE_RIDE_STATUSES,
  diffMin,
  formatMin,
  RIDE_STATUS_LABEL,
  RIDE_STATUS_STYLE,
  type RideRow,
} from "@/lib/rides";

function detail(r: RideRow): string {
  switch (r.status) {
    case "bekliyor":
      return `${formatDuration(hoursSince(r.created_at))}dir bekliyor`;
    case "atandi":
      return `${r.assigned_name ?? "Şoför"} için atandı${r.assigned_by_name ? ` (${r.assigned_by_name})` : ""}`;
    case "kabul":
      return `${r.accepted_name ?? "Şoför"} yolda${r.buggy_code ? ` · ${r.buggy_code}` : ""}`;
    case "alindi":
      return `${r.accepted_name ?? "Şoför"} misafiri aldı${r.buggy_code ? ` · ${r.buggy_code}` : ""}`;
    case "tamamlandi":
      return `${r.accepted_name ?? "Şoför"}${r.buggy_code ? ` · ${r.buggy_code}` : ""} · toplam ${formatMin(diffMin(r.created_at, r.completed_at))}`;
    case "iptal":
      return r.cancel_reason ? `İptal: ${r.cancel_reason}` : "İptal edildi";
  }
}

// Çağrı kartı: resepsiyon ve supervisor ekranlarında ortak kullanılır.
export function RideCard({
  ride,
  showCreator = false,
  children,
}: {
  ride: RideRow;
  showCreator?: boolean;
  children?: React.ReactNode;
}) {
  const active = ACTIVE_RIDE_STATUSES.includes(ride.status);
  return (
    <li className={`space-y-2 rounded-xl border bg-white p-4 ${active ? "border-slate-300" : "border-slate-200 opacity-80"}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-lg font-bold">{ride.stop_name}</p>
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${RIDE_STATUS_STYLE[ride.status]}`}>
          {RIDE_STATUS_LABEL[ride.status]}
        </span>
      </div>
      <p className="text-sm">
        {ride.passengers} kişi
        {ride.has_luggage && <span className="ml-2 rounded-full bg-violet-100 px-2 py-0.5 text-xs font-semibold text-violet-900">Bagajlı</span>}
      </p>
      {ride.note && <p className="whitespace-pre-wrap text-sm text-slate-700">Not: {ride.note}</p>}
      <p className="text-sm text-slate-600">{detail(ride)}</p>
      <p className="text-xs text-slate-500">
        {formatTime(ride.created_at)}
        {showCreator && ride.created_by_name ? ` · ${ride.created_by_name}` : ""}
      </p>
      {children}
    </li>
  );
}
