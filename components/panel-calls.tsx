import Link from "next/link";
import { cancelRide } from "@/app/cagri/actions";
import { AssignForm } from "@/app/panel/cagrilar/forms";
import { ActionForm } from "@/components/action-form";
import { RideCard } from "@/components/ride-card";
import { RIDE_LISTS, type RideList } from "@/lib/panel-rides";
import { ACTIVE_RIDE_STATUSES, type RideRow } from "@/lib/rides";

const LIST_TEXT: Record<RideList, { label: string; empty: string }> = {
  bekleyen: { label: "Bekleyen", empty: "Bekleyen çağrı yok." },
  kabul: { label: "Kabul edildi, tamamlanmadı", empty: "Kabul edilip tamamlanmamış çağrı yok." },
  acilan: { label: "Bugün açılan", empty: "Bugün açılan çağrı yok." },
  kapanan: { label: "Bugün kapatılan", empty: "Bugün kapatılan çağrı yok." },
};

type Driver = { id: string; full_name: string; buggy_code: string };

// Panelin "Çağrılar" sekmesi.
export function PanelCalls({
  groups,
  current,
  drivers,
}: {
  groups: Record<RideList, RideRow[]>;
  current: RideList;
  drivers: Driver[];
}) {
  const rides = groups[current];
  const done = groups.kapanan.filter((r) => r.status === "tamamlandi").length;

  return (
    <>
      <nav aria-label="Çağrı listeleri" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {RIDE_LISTS.map((key) => (
          <Link
            key={key}
            href={`/panel?gorunum=cagrilar&liste=${key}`}
            aria-current={key === current ? "true" : undefined}
            className={`rounded-2xl border-2 px-3.5 py-3 !no-underline transition active:scale-[0.98] ${
              key === current ? "border-brand bg-brand text-white shadow-sm" : "border-white bg-white text-slate-700"
            }`}
          >
            <span className="num block text-3xl font-extrabold leading-tight">{groups[key].length}</span>
            <span className="block text-sm font-bold">{LIST_TEXT[key].label}</span>
          </Link>
        ))}
      </nav>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600">
          {current === "kapanan"
            ? `${done} tamamlandı, ${groups.kapanan.length - done} iptal`
            : current === "acilan"
              ? "Bugün açılan tüm çağrılar"
              : "Önceki günlerden kalanlar dahil, en eski üstte"}
        </p>
        <div className="flex gap-2">
          <Link href="/panel/cagrilar" className="btn btn-secondary btn-sm">
            Çağrı raporu
          </Link>
          <Link href="/cagri" className="btn btn-primary btn-sm">
            + Buggy çağır
          </Link>
        </div>
      </div>

      {rides.length === 0 ? (
        <p className="empty">{LIST_TEXT[current].empty}</p>
      ) : (
        <ul className="grid gap-3 md:grid-cols-2">
          {rides.map((r) => (
            <RideCard key={r.id} ride={r} showCreator>
              {(r.status === "bekliyor" || r.status === "atandi") && <AssignForm rideId={r.id} drivers={drivers} />}
              {ACTIVE_RIDE_STATUSES.includes(r.status) && (
                <ActionForm action={cancelRide}>
                  <input type="hidden" name="ride_id" value={r.id} />
                  <button type="submit" className="btn btn-danger-outline btn-sm">
                    İptal et
                  </button>
                </ActionForm>
              )}
            </RideCard>
          ))}
        </ul>
      )}
    </>
  );
}
