import { ActionForm } from "@/components/action-form";
import Link from "next/link";
import { AutoRefresh } from "@/components/auto-refresh";
import { RideSection } from "@/components/ride-section";
import { BatteryMeter } from "@/components/battery-meter";
import { Header } from "@/components/header";
import { StatusBadge } from "@/components/status-badge";
import { StatusTiles } from "@/components/status-tiles";
import { TypeFilter, parseType } from "@/components/type-filter";
import { requireRole } from "@/lib/auth";
import { BUGGY_TYPE_LABEL } from "@/lib/checklist";
import { batteryTone, formatDateTime, formatDuration, hoursSince, TIME_ZONE } from "@/lib/format";
import { isStaleTrip } from "@/lib/stale-trip";
import { createClient } from "@/lib/supabase/server";
import { stopChargingByDriver } from "./actions";
import { EndTripForm } from "./forms";

type BoardRow = {
  buggy_id: string;
  code: string;
  type: string;
  status: string;
  charging_started_at: string | null;
  battery_pct: number | null;
  battery_at: string | null;
};

const GROUPS = [
  { status: "musait", title: "Müsait", collapsed: false },
  { status: "sarjda", title: "Şarjda", collapsed: false },
  { status: "kullanimda", title: "Kullanımda", collapsed: true },
  { status: "arizali", title: "Arızalı", collapsed: true },
] as const;

const notices: Record<string, string> = {
  birakildi: "Buggy bırakıldı, teşekkürler.",
  ariza: "Bildiriminiz alındı. Supervisor bilgilendirildi.",
};

function countByStatus(rows: { status: string }[]) {
  const count = (s: string) => rows.filter((r) => r.status === s).length;
  return { musait: count("musait"), sarjda: count("sarjda"), arizali: count("arizali") };
}

// Şarj kutusunun rengi: eşikler BatteryMeter ile aynı.
function batteryBlock(b: BoardRow) {
  if (b.status === "arizali") return "bg-red-700 text-white";
  if (b.status === "kullanimda" || b.battery_pct === null) return "bg-slate-200 text-slate-700";
  if (b.battery_pct < 30) return "bg-red-700 text-white";
  if (b.battery_pct < 60) return "bg-accent text-accent-ink";
  return "bg-emerald-700 text-white";
}

function formatTime(iso: string) {
  return new Date(iso).toLocaleString("tr-TR", {
    timeZone: TIME_ZONE,
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export const metadata = { title: "Buggy" };

export default async function SoforPage(props: PageProps<"/sofor">) {
  const profile = await requireRole(["driver", "supervisor", "admin"]);
  const { bildirim, tur, foto } = await props.searchParams;
  const typeFilter = parseType(tur);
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
    ? [...(boardData as BoardRow[])].filter((b) => !typeFilter || b.type === typeFilter).sort((a, b) => {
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
      <main id="icerik" className="mx-auto w-full max-w-md flex-1 space-y-5 px-4 py-6">
        {foto === "hata" && (
          <p role="alert" className="notice notice-warn">
            Kayıt alındı ancak fotoğraflar eklenemedi. Sorumluya bildirin.
          </p>
        )}
        {notice && (
          <p className="notice notice-ok">
            {notice}
          </p>
        )}

        {openTrip ? (
          <>
            <h1 className="sr-only">Buggy ve çağrılar</h1>
            <section className="card border-sky-200 bg-sky-50/70 p-4">
              <p className="eyebrow !text-sky-800">Şu an kullandığınız buggy</p>
              <p className="mt-1 text-3xl font-bold tracking-tight">{buggyRel?.code}</p>
              <p className="num mt-1 text-sm text-slate-600">
                {BUGGY_TYPE_LABEL[buggyRel?.type ?? ""] ?? ""} · Alış: {formatTime(openTrip.started_at)} ·
                Başlangıç: {openTrip.start_km} km, %{openTrip.start_battery_pct}
              </p>
            </section>

            {isStaleTrip(openTrip.started_at) && (
              <p role="status" className="notice notice-warn">
                Bu kullanım uzun süredir açık görünüyor ({formatDuration(hoursSince(openTrip.started_at))}).
                Buggy&apos;yi bıraktıysanız aşağıdaki formu doldurup kaydı kapatın.
              </p>
            )}

            {profile.role === "driver" && <RideSection userId={profile.id} />}

            <section>
              <h2 className="mb-3 text-lg font-semibold">Buggy&apos;yi bırak</h2>
              <EndTripForm tripId={openTrip.id} startKm={openTrip.start_km} userId={profile.id} />
            </section>

            <Link
              href={`/sofor/ariza?buggy=${openTrip.buggy_id}`}
              className="btn btn-danger-outline btn-lg"
            >
              Arıza / kaza bildir
            </Link>
          </>
        ) : (
          <>
            <Link
              href="/sofor/tara"
              className="btn btn-accent btn-lg min-h-[76px] !text-xl !font-extrabold"
            >
              <svg aria-hidden viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5">
                <path d="M3 3h5v5H3zM12 3h5v5h-5zM3 12h5v5H3zM12 12h2v2h-2zM16 12h1v1M12 16h1v1M15 15h2v2h-2z" strokeLinejoin="round" />
              </svg>
              QR okut
            </Link>

            <StatusTiles
              keys={["musait", "sarjda", "arizali"]}
              counts={countByStatus(buggies ?? [])}
              className="grid-cols-3"
            />

            <h1 className="text-lg font-extrabold">veya listeden seçin</h1>
            <TypeFilter basePath="/sofor" current={typeFilter} />

            {(boardData ?? []).length === 0 && (
              <p className="empty">Henüz tanımlı buggy yok. Supervisor ile görüşün.</p>
            )}
            {(boardData ?? []).length > 0 && (buggies ?? []).length === 0 && (
              <p className="empty">Bu türde buggy yok. &quot;Tümü&quot; seçeneğine dokunun.</p>
            )}

            {GROUPS.map((g) => {
              const items = (buggies ?? []).filter((b) => b.status === g.status);
              if (items.length === 0) return null;
              const list = (
                <ul className="space-y-2">
              {items.map((b) => {
                  const disabled = b.status === "arizali";
                  const body = (
                    <div className="flex items-center justify-between gap-3">
                      <div
                        aria-hidden
                        className={`num flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-lg font-extrabold ${batteryBlock(b)}`}
                      >
                        {b.status === "arizali" ? "!" : b.battery_pct === null ? "?" : `%${b.battery_pct}`}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-lg font-bold tracking-tight">{b.code}</p>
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
                          <p className={`num text-sm ${b.status === "musait" ? batteryTone(b.battery_pct) : "text-slate-600"}`}>
                            {b.battery_pct === null
                              ? "Şarj bilgisi yok"
                              : `${b.status === "sarjda" ? "Şarja takılırken" : "Son bilinen şarj"}: %${b.battery_pct}${
                                  b.status === "musait" && b.battery_at ? ` (${formatDateTime(b.battery_at)})` : ""
                                }`}
                          </p>
                        )}
                        {b.status !== "kullanimda" && b.status !== "arizali" && <BatteryMeter pct={b.battery_pct} className="mt-2 max-w-40" />}
                      </div>
                      <StatusBadge status={b.status} />
                    </div>
                  );
                  return (
                    <li key={b.buggy_id} className="space-y-1">
                      {disabled ? (
                        <div className="card bg-slate-50 p-3.5 opacity-70">{body}</div>
                      ) : (
                        <Link href={`/sofor/al/${b.buggy_id}`} className="card card-link block p-3.5">
                          {body}
                        </Link>
                      )}
                      {b.status === "sarjda" && (
                        <ActionForm
                          action={stopChargingByDriver}
                          className="mt-1.5 flex flex-wrap items-end gap-2 rounded-2xl border border-amber-200 bg-amber-50/70 p-3"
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
                              className="input mt-1 block !w-24"
                            />
                          </label>
                          <button
                            type="submit"
                            className="btn btn-warn flex-1"
                          >
                            Şarjdan çıkar
                          </button>
                        </ActionForm>
                      )}
                    </li>
                  );
                })}
                </ul>
              );
              return g.collapsed ? (
                <details key={g.status} id={g.status} className="group scroll-mt-24">
                  <summary className="eyebrow flex min-h-11 cursor-pointer list-none items-center justify-between rounded-xl px-1 [&::-webkit-details-marker]:hidden">
                    <span>
                      {g.title} <span className="num text-slate-400">({items.length})</span>
                    </span>
                    <span aria-hidden className="text-slate-400 transition group-open:rotate-180">▾</span>
                  </summary>
                  <div className="mt-2">{list}</div>
                </details>
              ) : (
                <section key={g.status} id={g.status} className="scroll-mt-24 space-y-2">
                  <h2 className="eyebrow">
                    {g.title} <span className="num text-slate-400">({items.length})</span>
                  </h2>
                  {list}
                </section>
              );
            })}

            <KullanimdaNotu buggies={buggies} />

            <Link
              href="/sofor/ariza"
              className="btn btn-danger-outline btn-lg"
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
