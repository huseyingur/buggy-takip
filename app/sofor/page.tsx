import Link from "next/link";
import { AutoRefresh } from "@/components/auto-refresh";
import { RideSection } from "@/components/ride-section";
import { Header } from "@/components/header";
import { requireRole } from "@/lib/auth";
import { BUGGY_STATUS_LABEL, BUGGY_TYPE_LABEL, BUGGY_TYPE_STYLE } from "@/lib/checklist";
import { batteryTone, formatDateTime, formatDuration, hoursSince } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import { stopChargingByDriver } from "./actions";
import { EndTripForm } from "./forms";

const statusStyle: Record<string, string> = {
  musait: "bg-emerald-100 text-emerald-800",
  kullanimda: "bg-sky-100 text-sky-800",
  sarjda: "bg-amber-100 text-amber-800",
  arizali: "bg-red-100 text-red-800",
};

type BoardRow = {
  buggy_id: string;
  code: string;
  type: string;
  status: string;
  charging_started_at: string | null;
  battery_pct: number | null;
  battery_at: string | null;
};

const notices: Record<string, string> = {
  birakildi: "Buggy bırakıldı, teşekkürler.",
  ariza: "Bildiriminiz alındı. Supervisor bilgilendirildi.",
};

function formatTime(iso: string) {
  return new Date(iso).toLocaleString("tr-TR", {
    timeZone: "Europe/Istanbul",
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export const metadata = { title: "Buggy" };

export default async function SoforPage(props: PageProps<"/sofor">) {
  const profile = await requireRole(["driver", "supervisor", "admin"]);
  const { bildirim } = await props.searchParams;
  const notice = typeof bildirim === "string" ? notices[bildirim] : undefined;

  const supabase = await createClient();

  // Şoförün üzerinde açık kullanım var mı?
  const { data: openTrip } = await supabase
    .from("trips")
    .select("id, buggy_id, started_at, start_km, start_battery_pct, buggies(code, type)")
    .eq("driver_id", profile.id)
    .is("ended_at", null)
    .maybeSingle();

  const buggyRel = openTrip
    ? Array.isArray(openTrip.buggies)
      ? openTrip.buggies[0]
      : openTrip.buggies
    : null;

  const { data: boardData } = openTrip ? { data: null } : await supabase.rpc("buggy_board");
  // Şoför için sıralama: müsait (şarjı yüksek önce), şarjda (en uzun bekleyen önce), kullanımda, arızalı
  const ORDER: Record<string, number> = { musait: 0, sarjda: 1, kullanimda: 2, arizali: 3 };
  const buggies = boardData
    ? [...(boardData as BoardRow[])].sort((a, b) => {
        const byStatus = (ORDER[a.status] ?? 9) - (ORDER[b.status] ?? 9);
        if (byStatus !== 0) return byStatus;
        if (a.status === "musait") return (b.battery_pct ?? -1) - (a.battery_pct ?? -1);
        if (a.status === "sarjda")
          return new Date(a.charging_started_at ?? 0).getTime() - new Date(b.charging_started_at ?? 0).getTime();
        return a.code.localeCompare(b.code, "tr", { numeric: true });
      })
    : null;

  return (
    <>
      <Header profile={profile} />
      <AutoRefresh seconds={openTrip && profile.role === "driver" ? 8 : 60} />
      <main className="mx-auto w-full max-w-md flex-1 space-y-5 px-4 py-6">
        {notice && (
          <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
            {notice}
          </p>
        )}

        {openTrip ? (
          <>
            <h1 className="sr-only">Buggy ve çağrılar</h1>
            <section className="rounded-xl border border-sky-200 bg-sky-50 p-4">
              <p className="text-sm text-sky-800">Şu an kullandığınız buggy</p>
              <p className="text-2xl font-bold">{buggyRel?.code}</p>
              <p className="text-sm text-slate-600">
                {BUGGY_TYPE_LABEL[buggyRel?.type ?? ""] ?? ""} · Alış: {formatTime(openTrip.started_at)} ·
                Başlangıç: {openTrip.start_km} km, %{openTrip.start_battery_pct}
              </p>
            </section>

            {profile.role === "driver" && <RideSection userId={profile.id} />}

            <section>
              <h2 className="mb-3 text-lg font-semibold">Buggy&apos;yi bırak</h2>
              <EndTripForm tripId={openTrip.id} startKm={openTrip.start_km} userId={profile.id} />
            </section>

            <Link
              href={`/sofor/ariza?buggy=${openTrip.buggy_id}`}
              className="block rounded-lg border border-red-300 py-3 text-center font-semibold text-red-700 hover:bg-red-50"
            >
              Arıza / kaza bildir
            </Link>
          </>
        ) : (
          <>
            <Link
              href="/sofor/tara"
              className="block rounded-xl bg-sky-700 py-4 text-center text-lg font-semibold text-white hover:bg-sky-800"
            >
              QR okut
            </Link>

            <h1 className="text-lg font-bold">veya listeden seçin</h1>

            {(buggies ?? []).length === 0 && (
              <p className="rounded-lg bg-slate-100 px-3 py-3 text-sm text-slate-700">
                Henüz tanımlı buggy yok. Supervisor ile görüşün.
              </p>
            )}

            <ul className="space-y-2">
              {(buggies ?? []).map((b) => {
                const disabled = b.status === "arizali";
                const body = (
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-lg font-bold">{b.code}</p>
                      <p className="text-sm text-slate-500">{BUGGY_TYPE_LABEL[b.type]}</p>
                      {b.status === "sarjda" && b.charging_started_at && (
                        <p className="mt-1 text-sm font-medium text-amber-700">
                          {formatDuration(hoursSince(b.charging_started_at))}dir şarjda
                          <span className="font-normal text-slate-500">
                            {" "}
                            (başlangıç: {formatDateTime(b.charging_started_at)})
                          </span>
                        </p>
                      )}
                      {b.status !== "kullanimda" && b.status !== "arizali" && (
                        <p className={`text-sm ${b.status === "musait" ? batteryTone(b.battery_pct) : "text-slate-600"}`}>
                          {b.battery_pct === null
                            ? "Şarj bilgisi yok"
                            : `${b.status === "sarjda" ? "Şarja takılırken" : "Son bilinen şarj"}: %${b.battery_pct}${
                                b.status === "musait" && b.battery_at ? ` (${formatDateTime(b.battery_at)})` : ""
                              }`}
                        </p>
                      )}
                    </div>
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyle[b.status]}`}>
                      {BUGGY_STATUS_LABEL[b.status]}
                    </span>
                  </div>
                );
                return (
                  <li key={b.buggy_id} className="space-y-1">
                    {disabled ? (
                      <div className={`rounded-xl border border-l-8 border-slate-200 bg-slate-100 p-4 opacity-60 ${BUGGY_TYPE_STYLE[b.type]?.border ?? ""}`}>{body}</div>
                    ) : (
                      <Link href={`/sofor/al/${b.buggy_id}`} className={`block rounded-xl border border-l-8 border-slate-200 bg-white p-4 hover:border-sky-500 ${BUGGY_TYPE_STYLE[b.type]?.border ?? ""}`}>
                        {body}
                      </Link>
                    )}
                    {b.status === "sarjda" && (
                      <form
                        action={stopChargingByDriver}
                        className="mt-1 flex items-end gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3"
                      >
                        <input type="hidden" name="buggy_id" value={b.buggy_id} />
                        <label className="text-sm font-medium text-slate-700">
                          Şarj yüzdesi (%)
                          <input
                            name="sarj"
                            type="number"
                            inputMode="numeric"
                            min={0}
                            max={100}
                            defaultValue={100}
                            required
                            className="mt-1 block w-24 rounded-lg border border-slate-300 bg-white px-3 py-2 text-base"
                          />
                        </label>
                        <button
                          type="submit"
                          className="min-h-11 flex-1 rounded-lg bg-amber-700 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-800"
                        >
                          Şarjdan çıkar
                        </button>
                      </form>
                    )}
                  </li>
                );
              })}
            </ul>

            <KullanimdaNotu buggies={buggies} />

            <Link
              href="/sofor/ariza"
              className="block rounded-lg border border-red-300 py-3 text-center font-semibold text-red-700 hover:bg-red-50"
            >
              Arıza / kaza bildir
            </Link>
          </>
        )}
      </main>
    </>
  );
}

function KullanimdaNotu({ buggies }: { buggies: { status: string }[] | null }) {
  if (!buggies?.some((b) => b.status === "kullanimda")) return null;
  return (
    <p className="text-xs text-slate-500">
      &quot;Kullanımda&quot; görünen bir buggy&apos;yi alırsanız, önceki kullanım otomatik kapanır ve
      supervisor&apos;a uyarı gider.
    </p>
  );
}
