import { formatDateTime, formatDuration, formatTime, hoursSince, localDay } from "@/lib/format";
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

const STEPS = ["Çağrıldı", "Yolda", "Alındı", "Bitti"];
const STEP_INDEX: Partial<Record<RideRow["status"], number>> = { bekliyor: 0, atandi: 0, kabul: 1, alindi: 2 };

// Devam eden çağrının hangi aşamada olduğunu gösterir.
function RideSteps({ status }: { status: RideRow["status"] }) {
  const current = STEP_INDEX[status] ?? 0;
  return (
    <ol className="grid grid-cols-4 gap-1.5">
      {STEPS.map((label, i) => (
        <li key={label} aria-current={i === current ? "step" : undefined} className="text-center text-xs font-bold">
          <span aria-hidden className={`mb-1 block h-2.5 rounded-full ${i <= current ? "bg-emerald-600" : "bg-slate-200"}`} />
          <span className={i <= current ? "text-slate-900" : "text-slate-500"}>{label}</span>
        </li>
      ))}
    </ol>
  );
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
    <li className={`card space-y-2 p-4 ${active ? "" : "opacity-75"}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-lg font-bold">{ride.stop_name}</p>
        <span className={`badge ${RIDE_STATUS_STYLE[ride.status]}`}>
          {RIDE_STATUS_LABEL[ride.status]}
        </span>
      </div>
      <p className="text-sm">
        {ride.passengers} kişi
        {ride.has_luggage && <span className="badge ml-2 bg-violet-100 text-violet-900">Bagajlı</span>}
      </p>
      {ride.note && <p className="whitespace-pre-wrap text-sm text-slate-700">Not: {ride.note}</p>}
      <p className="text-sm text-slate-600">{detail(ride)}</p>
      {active && <RideSteps status={ride.status} />}
      <p className="text-xs text-slate-500">
        {/* Önceki günlerden kalan çağrıda tarih de görünür */}
        {localDay(new Date(ride.created_at)) === localDay() ? formatTime(ride.created_at) : formatDateTime(ride.created_at)}
        {showCreator && ride.created_by_name ? ` · ${ride.created_by_name}` : ""}
      </p>
      {children}
    </li>
  );
}
