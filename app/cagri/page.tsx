import { AutoRefresh } from "@/components/auto-refresh";
import { Header } from "@/components/header";
import { RideCard } from "@/components/ride-card";
import { requireRole } from "@/lib/auth";
import { daysAgoIso } from "@/lib/format";
import { ACTIVE_RIDE_STATUSES, type RideRow } from "@/lib/rides";
import { createClient } from "@/lib/supabase/server";
import { cancelRide } from "./actions";
import { RideForm } from "./forms";

export const metadata = { title: "Buggy Çağır" };

export default async function CagriPage() {
  const profile = await requireRole(["reception", "supervisor", "admin"]);
  const supabase = await createClient();

  const [{ data: stops }, { data: rides }] = await Promise.all([
    supabase.from("stops").select("id, name").eq("is_active", true).order("sort_order").order("name"),
    supabase.rpc("ride_list", { p_only_mine: true, p_since: daysAgoIso(1) }),
  ]);

  const all = (rides ?? []) as RideRow[];
  const active = all.filter((r) => ACTIVE_RIDE_STATUSES.includes(r.status));
  const recent = all.filter((r) => !ACTIVE_RIDE_STATUSES.includes(r.status)).slice(0, 8);

  return (
    <>
      <Header profile={profile} />
      <AutoRefresh seconds={10} />
      <main className="mx-auto w-full max-w-2xl flex-1 space-y-6 px-4 py-6">
        <h1 className="text-xl font-bold">Buggy Çağır</h1>

        {(stops ?? []).length === 0 ? (
          <p className="rounded-lg bg-amber-50 px-3 py-3 text-sm text-amber-900">
            Tanımlı durak yok. Admin&apos;in Çağrı Ayarları sayfasından durak eklemesi gerekir.
          </p>
        ) : (
          <RideForm stops={stops ?? []} />
        )}

        <section className="space-y-2">
          <h2 className="font-semibold">Devam eden çağrılarım ({active.length})</h2>
          {active.length === 0 && <p className="text-sm text-slate-600">Devam eden çağrı yok.</p>}
          <ul className="space-y-3">
            {active.map((r) => (
              <RideCard key={r.id} ride={r}>
                <form action={cancelRide}>
                  <input type="hidden" name="ride_id" value={r.id} />
                  <button
                    type="submit"
                    className="min-h-10 rounded-lg border border-red-300 px-3 text-sm font-semibold text-red-700 hover:bg-red-50"
                  >
                    Çağrıyı iptal et
                  </button>
                </form>
              </RideCard>
            ))}
          </ul>
        </section>

        {recent.length > 0 && (
          <section className="space-y-2">
            <h2 className="font-semibold">Son çağrılar</h2>
            <ul className="space-y-3">
              {recent.map((r) => (
                <RideCard key={r.id} ride={r} />
              ))}
            </ul>
          </section>
        )}
      </main>
    </>
  );
}
