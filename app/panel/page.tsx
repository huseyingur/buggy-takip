import { ActionForm } from "@/components/action-form";
import Link from "next/link";
import { AutoRefresh } from "@/components/auto-refresh";
import { BatteryMeter } from "@/components/battery-meter";
import { Header } from "@/components/header";
import { PanelCalls } from "@/components/panel-calls";
import { StatusTiles } from "@/components/status-tiles";
import { TypeFilter, parseType } from "@/components/type-filter";
import { requireRole } from "@/lib/auth";
import { BUGGY_TYPE_LABEL, BUGGY_TYPE_STYLE } from "@/lib/checklist";
import { batteryTone, daysAgoIso, formatDateTime, formatDuration, hoursSince, dayRange, localDay } from "@/lib/format";
import { groupRides, parseRideList, toRideRow, type BoardRide } from "@/lib/panel-rides";
import { createClient } from "@/lib/supabase/server";
import { AlertSeen } from "@/components/alert-seen";
import { stopCharging } from "./actions";

type Overview = {
  buggy_id: string;
  code: string;
  type: string;
  status: "musait" | "kullanimda" | "sarjda" | "arizali";
  driver_name: string | null;
  trip_id: string | null;
  trip_started_at: string | null;
  charging_started_at: string | null;
  open_incidents: number;
};

const STATUS_FILTERS = [
  { key: "", label: "Tümü" },
  { key: "musait", label: "Müsait" },
  { key: "kullanimda", label: "Kullanımda" },
  { key: "sarjda", label: "Şarjda" },
  { key: "arizali", label: "Arızalı" },
] as const;

function panelHref(tur: string, durum: string) {
  const query = new URLSearchParams();
  if (tur) query.set("tur", tur);
  if (durum) query.set("durum", durum);
  return query.size ? `/panel?${query}` : "/panel";
}

function chip(active: boolean) {
  return `inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-full border-2 px-4 text-sm font-bold !no-underline transition ${
    active ? "border-brand bg-brand text-white shadow-sm" : "border-white bg-white text-slate-700 hover:border-sky-300"
  }`;
}

type Board = { buggy_id: string; battery_pct: number | null; battery_at: string | null };
type OpenIncident = {
  id: string;
  buggy_id: string;
  type: "ariza" | "kaza";
  description: string;
  status: "acik" | "serviste";
  buggy_unusable: boolean;
};

const alertStyle: Record<string, string> = {
  yeni_ariza_kaza: "border-red-700 bg-red-700 text-white",
  otomatik_kapanma: "border-accent bg-accent text-accent-ink",
  uzun_kullanim: "border-accent bg-accent text-accent-ink",
  uzun_sarj: "border-accent bg-accent text-accent-ink",
  cagri_bekliyor: "border-red-700 bg-red-700 text-white",
};

function Section({
  id,
  title,
  count,
  children,
}: {
  id: string;
  title: string;
  count: number;
  children: React.ReactNode;
}) {
  if (count === 0) return null;
  return (
    <section id={id} className="scroll-mt-28 space-y-2">
      <h2 className="eyebrow">
        {title} <span className="num text-slate-400">({count})</span>
      </h2>
      <div className="grid gap-2 sm:grid-cols-2">{children}</div>
    </section>
  );
}

function Card({
  b,
  faults,
  children,
}: {
  b: Overview;
  faults: OpenIncident[];
  children?: React.ReactNode;
}) {
  return (
    <div
      className={`card border-l-4 p-4 ${BUGGY_TYPE_STYLE[b.type]?.border ?? "border-l-slate-300"}`}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-lg font-bold tracking-tight">{b.code}</p>
        <p className={`badge ${BUGGY_TYPE_STYLE[b.type]?.badge ?? "bg-slate-100"}`}>
          {BUGGY_TYPE_LABEL[b.type]}
        </p>
      </div>
      {children}
      {faults.length > 0 && (
        <ul className="mt-2 space-y-1 border-t border-slate-100 pt-2">
          {faults.map((f) => (
            <li key={f.id} className="text-xs text-red-800">
              <span className="font-semibold">{f.type === "kaza" ? "Kaza" : "Arıza"}:</span>{" "}
              <span className="whitespace-pre-wrap">{f.description}</span>
              {f.status === "serviste" && <span className="text-slate-500"> (serviste)</span>}
              {!f.buggy_unusable && <span className="text-slate-500"> · kullanıma engel değil</span>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function batteryText(g: Board | undefined) {
  if (!g || g.battery_pct === null) return "Şarj bilgisi yok";
  return `Şarj: %${g.battery_pct}${g.battery_at ? ` (${formatDateTime(g.battery_at)})` : ""}`;
}

export const metadata = { title: "Panel" };

export default async function PanelPage(props: PageProps<"/panel">) {
  const profile = await requireRole(["admin", "supervisor"]);
  const params = await props.searchParams;
  const typeFilter = parseType(params.tur);
  const statusFilter = STATUS_FILTERS.find((s) => s.key === params.durum)?.key ?? "";
  const showCalls = params.gorunum === "cagrilar";
  const supabase = await createClient();

  const [{ data: counts }, { data: alerts }, { data: overview }, { data: board }, { data: openIncidents }, { data: rideData, error: rideError }, { data: driverData }, { count: openAlertCount }] = await Promise.all([
    supabase.from("dashboard_counts").select("*").single(),
    supabase
      .from("alerts")
      .select("id, type, message, created_at, trip_id")
      .is("resolved_at", null)
      .gte("created_at", daysAgoIso(7))
      .order("created_at", { ascending: false })
      .limit(50),
    supabase.from("buggy_overview").select("*").order("code"),
    supabase.rpc("buggy_board"),
    supabase
      .from("incidents")
      .select("id, buggy_id, type, description, status, buggy_unusable")
      .in("status", ["acik", "serviste"])
      .order("occurred_at"),
    // Açık çağrıların tümü + son 30 gün (bugün kapatılanları bulmak için)
    supabase.rpc("ride_board", { p_hours: 720 }),
    showCalls ? supabase.rpc("assignable_drivers") : Promise.resolve({ data: null }),
    supabase.from("alerts").select("id", { count: "exact", head: true }).is("resolved_at", null),
  ]);

  if (rideError) console.error("panel ride_board", rideError.code, rideError.message);
  const rides = ((rideData ?? []) as BoardRide[]).map(toRideRow);
  const rideGroups = groupRides(rides, dayRange(localDay())!);
  const openRideCount = rideGroups.bekleyen.length + rideGroups.kabul.length;

  // Bu kullanıcının daha önce gördüğü uyarılar listeden çıkarılır
  const alertIds = (alerts ?? []).map((a) => a.id);
  const { data: reads } = alertIds.length
    ? await supabase.from("alert_reads").select("alert_id").in("alert_id", alertIds)
    : { data: [] as { alert_id: string }[] };
  const seen = new Set((reads ?? []).map((r) => r.alert_id));
  const newAlerts = (alerts ?? []).filter((a) => !seen.has(a.id));

  const boardById = new Map(((board ?? []) as Board[]).map((g) => [g.buggy_id, g]));
  const faultsBy = new Map<string, OpenIncident[]>();
  for (const f of (openIncidents ?? []) as OpenIncident[]) {
    faultsBy.set(f.buggy_id, [...(faultsBy.get(f.buggy_id) ?? []), f]);
  }
  const faultsOf = (id: string) => faultsBy.get(id) ?? [];

  const list = ((overview ?? []) as Overview[]).filter((b) => !typeFilter || b.type === typeFilter);
  const by = (s: Overview["status"]) =>
    statusFilter && statusFilter !== s ? [] : list.filter((b) => b.status === s);
  const countOf = (s: string) => (s ? list.filter((b) => b.status === s).length : list.length);
  const shownCount = countOf(statusFilter);

  // Müsaitler: bilinen şarj yüzdesi yüksek olan üstte, bilgisi olmayanlar en altta
  const musait = by("musait").sort(
    (a, b) => (boardById.get(b.buggy_id)?.battery_pct ?? -1) - (boardById.get(a.buggy_id)?.battery_pct ?? -1),
  );

  const sarjda = by("sarjda").sort(
    (a, b) =>
      new Date(a.charging_started_at ?? 0).getTime() - new Date(b.charging_started_at ?? 0).getTime(),
  );

  return (
    <>
      <Header profile={profile} />
      <AutoRefresh seconds={showCalls ? 10 : 30} />
      <main id="icerik" className="mx-auto w-full max-w-5xl flex-1 space-y-6 px-4 py-6">
        <h1 className="sr-only">{showCalls ? "Çağrılar" : "Buggy durumu"}</h1>
        <nav aria-label="Panel görünümü" className="grid grid-cols-2 gap-1 rounded-full bg-white p-1 shadow-sm">
          <Link href="/panel" aria-current={showCalls ? undefined : "page"} className={`${chip(!showCalls)} justify-center`}>
            Buggyler
          </Link>
          <Link
            href="/panel?gorunum=cagrilar"
            aria-current={showCalls ? "page" : undefined}
            className={`${chip(showCalls)} justify-center`}
          >
            Çağrılar
            {!rideError && (
              <span className={`badge num ${openRideCount > 0 ? "bg-red-700 text-white" : "bg-slate-100 text-slate-700"}`}>
                {openRideCount}
                <span className="sr-only"> açık çağrı</span>
              </span>
            )}
          </Link>
        </nav>

        {showCalls ? (
          rideError ? (
            <p role="alert" className="notice notice-warn">Çağrılar yüklenemedi. Sayfayı yenileyin.</p>
          ) : (
            <PanelCalls
              groups={rideGroups}
              current={parseRideList(params.liste)}
              drivers={(driverData ?? []) as { id: string; full_name: string; buggy_code: string }[]}
            />
          )
        ) : (
          <>
            <StatusTiles
              counts={counts ?? {}}
              className="grid-cols-2 sm:grid-cols-4"
              hrefFor={(key) => panelHref(typeFilter, key)}
            />

            {(openAlertCount ?? 0) > 0 && (
              <p className="text-sm">
                <Link href="/panel/uyarilar" className="font-semibold text-sky-700 underline">
                  Tüm açık uyarılar ({openAlertCount})
                </Link>
                <span className="text-slate-500"> · çözülenleri buradan kapatın</span>
              </p>
            )}

            {newAlerts.length > 0 && (
              <section className="space-y-2">
                <h2 className="eyebrow">
                  Yeni uyarılar <span className="num text-slate-400">({newAlerts.length})</span>
                </h2>
                <ul className="space-y-2">
                  {newAlerts.map((a) => (
                    <li
                      key={a.id}
                      className={`flex items-start justify-between gap-3 rounded-2xl border p-3.5 ${alertStyle[a.type] ?? ""}`}
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-bold">{a.message}</p>
                        <p className="mt-0.5 text-xs font-medium">{formatDateTime(a.created_at)}</p>
                      </div>
                      <div className="flex shrink-0 flex-col items-end gap-1.5">
                        {a.trip_id && (a.type === "otomatik_kapanma" || a.type === "uzun_kullanim") && (
                          <Link
                            href={`/panel/gecmis?trip=${a.trip_id}`}
                            className="btn btn-secondary btn-sm whitespace-nowrap"
                          >
                            Düzelt
                          </Link>
                        )}
                        {a.type === "cagri_bekliyor" && (
                          <Link
                            href="/panel?gorunum=cagrilar"
                            className="btn btn-secondary btn-sm whitespace-nowrap"
                          >
                            Çağrılar
                          </Link>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
                <AlertSeen ids={newAlerts.map((a) => a.id)} />
              </section>
            )}

            <div className="space-y-2">
              <TypeFilter basePath="/panel" current={typeFilter} status={statusFilter} />
              <nav aria-label="Buggy durumuna göre süz" className="flex flex-wrap gap-2">
                {STATUS_FILTERS.map((s) => (
                  <Link
                    key={s.key || "tumu"}
                    href={panelHref(typeFilter, s.key)}
                    aria-current={s.key === statusFilter ? "true" : undefined}
                    className={chip(s.key === statusFilter)}
                  >
                    {s.label} <span className="num">({countOf(s.key)})</span>
                  </Link>
                ))}
              </nav>
            </div>

            <Section id="musait" title="Müsait (şarjı yüksek olan üstte)" count={musait.length}>
              {musait.map((b) => (
                <Card key={b.buggy_id} b={b} faults={faultsOf(b.buggy_id)}>
                  <p className={`num mt-1 text-sm ${batteryTone(boardById.get(b.buggy_id)?.battery_pct)}`}>
                    {batteryText(boardById.get(b.buggy_id))}
                  </p>
                  <BatteryMeter pct={boardById.get(b.buggy_id)?.battery_pct} className="mt-2" />
                </Card>
              ))}
            </Section>

            <Section id="kullanimda" title="Kullanımda" count={by("kullanimda").length}>
              {by("kullanimda").map((b) => (
                <Card key={b.buggy_id} b={b} faults={faultsOf(b.buggy_id)}>
                  <p className="mt-1 text-sm font-medium text-sky-800">{b.driver_name}</p>
                  {b.trip_started_at && (
                    <p className="text-sm text-slate-600">
                      Alış: {formatDateTime(b.trip_started_at)} ({formatDuration(hoursSince(b.trip_started_at))})
                    </p>
                  )}
                  {b.trip_id && (
                    <div className="mt-3 border-t border-slate-100 pt-3">
                      {/* Şoför bırakmayı unuttuysa: Geçmiş sayfasında kapatma formu açık gelir */}
                      <Link href={`/panel/gecmis?trip=${b.trip_id}`} className="btn btn-warn btn-sm">
                        Kullanımı bitir
                      </Link>
                    </div>
                  )}
                </Card>
              ))}
            </Section>

            <Section id="sarjda" title="Şarjda (en uzun bekleyen üstte)" count={sarjda.length}>
              {sarjda.map((b) => {
                const h = b.charging_started_at ? hoursSince(b.charging_started_at) : 0;
                const tone = h >= 12 ? "text-red-700" : h >= 8 ? "text-amber-700" : "text-slate-700";
                return (
                  <Card key={b.buggy_id} b={b} faults={faultsOf(b.buggy_id)}>
                    <p className={`mt-1 text-sm font-semibold ${tone}`}>{formatDuration(h)}dir şarjda</p>
                    <p className="text-sm text-slate-600">Şarja konuldu: {formatDateTime(b.charging_started_at)}</p>
                    <p className="text-xs text-slate-500">
                      Şarja takılırken: {boardById.get(b.buggy_id)?.battery_pct != null ? `%${boardById.get(b.buggy_id)?.battery_pct}` : "bilgi yok"}
                    </p>
                    <ActionForm action={stopCharging} className="mt-3 flex flex-wrap items-end gap-2 border-t border-slate-100 pt-3">
                      <input type="hidden" name="buggy_id" value={b.buggy_id} />
                      <label className="text-xs font-medium text-slate-600">
                        Şarj yüzdesi
                        <input
                          name="sarj"
                          type="number"
                          inputMode="numeric"
                          min={0}
                          max={100}
                          defaultValue={100}
                          required
                          className="input input-sm mt-0.5 block !w-20"
                        />
                      </label>
                      <button
                        type="submit"
                        className="btn btn-warn btn-sm"
                      >
                        Şarjdan çıkar
                      </button>
                    </ActionForm>
                  </Card>
                );
              })}
            </Section>

            <Section id="arizali" title="Arızalı / kullanılamaz" count={by("arizali").length}>
              {by("arizali").map((b) => (
                <Card key={b.buggy_id} b={b} faults={faultsOf(b.buggy_id)} />
              ))}
            </Section>

            {shownCount === 0 && (
              <p className="empty">
                {(overview ?? []).length === 0
                  ? "Henüz buggy tanımlı değil. Admin, Buggyler sayfasından ekleyebilir."
                  : "Bu filtreye uyan buggy yok."}
              </p>
            )}
          </>
        )}
      </main>
    </>
  );
}
