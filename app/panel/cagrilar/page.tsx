import Link from "next/link";
import { AutoRefresh } from "@/components/auto-refresh";
import { Header } from "@/components/header";
import { RideCard } from "@/components/ride-card";
import { cancelRide } from "@/app/cagri/actions";
import { requireRole } from "@/lib/auth";
import { dayRange, daysAgoIso } from "@/lib/format";
import { ACTIVE_RIDE_STATUSES, diffMin, dispatchLabel, formatMin, type RideRow } from "@/lib/rides";
import { createClient } from "@/lib/supabase/server";
import { AssignForm } from "./forms";

export const metadata = { title: "Çağrılar" };

const periods = [
  { key: "bugun", label: "Bugün" },
  { key: "7", label: "Son 7 gün" },
] as const;

function avg(values: (number | null)[]): number | null {
  const v = values.filter((x): x is number => x !== null);
  return v.length === 0 ? null : v.reduce((a, b) => a + b, 0) / v.length;
}

export default async function CagrilarPage(props: PageProps<"/panel/cagrilar">) {
  const profile = await requireRole(["admin", "supervisor"]);
  const { donem } = await props.searchParams;
  const period = donem === "7" ? "7" : "bugun";

  const today = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Istanbul" });
  const since = period === "7" ? daysAgoIso(7) : (dayRange(today)?.from ?? daysAgoIso(1));

  const supabase = await createClient();
  const [{ data: rideData }, { data: driverData }, { data: modeRow }] = await Promise.all([
    supabase.rpc("ride_list", { p_only_mine: false, p_since: since }),
    supabase.rpc("assignable_drivers"),
    supabase.from("app_settings").select("value").eq("key", "ride_dispatch_mode").maybeSingle(),
  ]);

  const rides = (rideData ?? []) as RideRow[];
  const drivers = (driverData ?? []) as { id: string; full_name: string; buggy_code: string }[];
  const active = rides.filter((r) => ACTIVE_RIDE_STATUSES.includes(r.status)).reverse();
  const finished = rides.filter((r) => !ACTIVE_RIDE_STATUSES.includes(r.status));
  const done = rides.filter((r) => r.status === "tamamlandi");

  const stats = [
    { label: "Toplam çağrı", value: String(rides.length) },
    { label: "Tamamlanan", value: String(done.length) },
    { label: "İptal", value: String(rides.filter((r) => r.status === "iptal").length) },
    { label: "Ort. kabul süresi", value: formatMin(avg(rides.map((r) => diffMin(r.created_at, r.accepted_at)))) },
    { label: "Ort. alış süresi", value: formatMin(avg(rides.map((r) => diffMin(r.accepted_at, r.picked_up_at)))) },
    { label: "Ort. toplam süre", value: formatMin(avg(done.map((r) => diffMin(r.created_at, r.completed_at)))) },
  ];

  return (
    <>
      <Header profile={profile} />
      <AutoRefresh seconds={10} />
      <main className="mx-auto w-full max-w-5xl flex-1 space-y-6 px-4 py-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-xl font-bold">Çağrılar</h1>
          <Link
            href="/cagri"
            className="inline-flex min-h-11 items-center rounded-lg bg-sky-700 px-4 text-sm font-semibold text-white hover:bg-sky-800"
          >
            + Buggy çağır
          </Link>
        </div>

        <p className="rounded-lg bg-slate-100 px-3 py-2 text-sm text-slate-700">
          Dağıtım yöntemi: <strong>{dispatchLabel(modeRow?.value)}</strong>
          {profile.role === "admin" && (
            <>
              {" "}
              ·{" "}
              <Link href="/panel/cagri-ayarlari" className="font-medium text-sky-700 underline">
                değiştir
              </Link>
            </>
          )}
        </p>

        <section aria-labelledby="aktif" className="space-y-2">
          <h2 id="aktif" className="font-semibold">
            Devam eden çağrılar ({active.length})
          </h2>
          {active.length === 0 && <p className="text-sm text-slate-600">Devam eden çağrı yok.</p>}
          <ul className="grid gap-3 md:grid-cols-2">
            {active.map((r) => (
              <RideCard key={r.id} ride={r} showCreator>
                {(r.status === "bekliyor" || r.status === "atandi") && <AssignForm rideId={r.id} drivers={drivers} />}
                <form action={cancelRide}>
                  <input type="hidden" name="ride_id" value={r.id} />
                  <button
                    type="submit"
                    className="min-h-10 rounded-lg border border-red-300 px-3 text-sm font-semibold text-red-700 hover:bg-red-50"
                  >
                    İptal et
                  </button>
                </form>
              </RideCard>
            ))}
          </ul>
        </section>

        <section aria-labelledby="ozet" className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <h2 id="ozet" className="font-semibold">
              Özet
            </h2>
            <div className="flex gap-2">
              {periods.map((p) => (
                <Link
                  key={p.key}
                  href={`/panel/cagrilar?donem=${p.key}`}
                  className={`inline-flex min-h-10 items-center rounded-full px-4 text-sm font-medium ${
                    period === p.key ? "bg-sky-700 text-white" : "border border-slate-300 bg-white"
                  }`}
                >
                  {p.label}
                </Link>
              ))}
            </div>
          </div>
          <dl className="grid grid-cols-2 gap-3 md:grid-cols-3">
            {stats.map((s) => (
              <div key={s.label} className="rounded-xl border border-slate-200 bg-white p-3">
                <dt className="text-xs text-slate-600">{s.label}</dt>
                <dd className="mt-1 text-xl font-bold">{s.value}</dd>
              </div>
            ))}
          </dl>
          <p className="text-xs text-slate-500">
            Kabul süresi: çağrıdan şoförün kabulüne. Alış süresi: kabulden misafirin alınmasına.
          </p>
        </section>

        <section aria-labelledby="gecmis" className="space-y-2">
          <h2 id="gecmis" className="font-semibold">
            Biten çağrılar ({finished.length})
          </h2>
          {finished.length === 0 && <p className="text-sm text-slate-600">Bu dönemde biten çağrı yok.</p>}
          <ul className="grid gap-3 md:grid-cols-2">
            {finished.map((r) => (
              <RideCard key={r.id} ride={r} showCreator>
                {r.status === "tamamlandi" && (
                  <p className="text-xs text-slate-500">
                    Kabul: {formatMin(diffMin(r.created_at, r.accepted_at))} · Alış: {formatMin(diffMin(r.accepted_at, r.picked_up_at))}
                  </p>
                )}
              </RideCard>
            ))}
          </ul>
        </section>
      </main>
    </>
  );
}
