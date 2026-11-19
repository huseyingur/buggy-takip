import { Header } from "@/components/header";
import { requireRole } from "@/lib/auth";
import { BUGGY_TYPE_LABEL } from "@/lib/checklist";
import { dayRange, formatDateTime, formatDuration } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";

type Trip = {
  id: string;
  started_at: string;
  ended_at: string | null;
  buggy_code: string;
  buggy_type: string;
  driver_name: string;
  start_km: number;
  end_km: number | null;
  km_driven: number | null;
  start_battery_pct: number;
  end_battery_pct: number | null;
  left_on_charge: boolean | null;
  close_reason: "normal" | "yeni_surucu" | "supervisor" | null;
};

const selectClass =
  "w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-sm outline-none focus:border-sky-600";

export default async function GecmisPage(props: PageProps<"/panel/gecmis">) {
  const profile = await requireRole(["admin", "supervisor"]);
  const sp = await props.searchParams;
  const buggy = typeof sp.buggy === "string" ? sp.buggy : "";
  const sofor = typeof sp.sofor === "string" ? sp.sofor : "";
  const gun = typeof sp.gun === "string" ? sp.gun : "";

  const supabase = await createClient();

  let query = supabase
    .from("trip_log")
    .select("*")
    .order("started_at", { ascending: false })
    .limit(200);
  if (buggy) query = query.eq("buggy_code", buggy);
  if (sofor) query = query.eq("driver_name", sofor);
  const range = gun ? dayRange(gun) : null;
  if (range) query = query.gte("started_at", range.from).lt("started_at", range.to);

  const [{ data }, { data: buggies }, { data: drivers }] = await Promise.all([
    query,
    supabase.from("buggies").select("code").order("code"),
    supabase.from("profiles").select("full_name").eq("role", "driver").order("full_name"),
  ]);

  const trips = (data ?? []) as Trip[];

  return (
    <>
      <Header profile={profile} />
      <main className="mx-auto w-full max-w-5xl flex-1 space-y-5 px-4 py-6">
        <h1 className="text-xl font-bold">Kullanım geçmişi</h1>

        <form method="get" className="grid gap-2 rounded-xl border border-slate-200 bg-white p-3 sm:grid-cols-[1fr_1fr_1fr_auto]">
          <select name="buggy" defaultValue={buggy} className={selectClass}>
            <option value="">Tüm buggyler</option>
            {(buggies ?? []).map((b) => (
              <option key={b.code} value={b.code}>{b.code}</option>
            ))}
          </select>
          <select name="sofor" defaultValue={sofor} className={selectClass}>
            <option value="">Tüm şoförler</option>
            {(drivers ?? []).map((d) => (
              <option key={d.full_name} value={d.full_name}>{d.full_name}</option>
            ))}
          </select>
          <input type="date" name="gun" defaultValue={gun} className={selectClass} />
          <button type="submit" className="rounded-lg bg-sky-700 px-4 py-1.5 text-sm font-semibold text-white hover:bg-sky-800">
            Filtrele
          </button>
        </form>

        <p className="text-xs text-slate-500">
          {trips.length} kayıt gösteriliyor{trips.length === 200 && " (en yeni 200; filtreyle daraltın)"}.
        </p>

        <ul className="space-y-2">
          {trips.map((t) => {
            const duration = t.ended_at
              ? formatDuration((new Date(t.ended_at).getTime() - new Date(t.started_at).getTime()) / 3_600_000)
              : null;
            return (
              <li key={t.id} className="rounded-xl border border-slate-200 bg-white p-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="font-semibold">
                    {t.buggy_code} <span className="font-normal text-slate-500">· {BUGGY_TYPE_LABEL[t.buggy_type]}</span>
                  </p>
                  <p className="text-sm font-medium">{t.driver_name}</p>
                </div>
                <p className="mt-1 text-sm text-slate-600">
                  {formatDateTime(t.started_at)} → {t.ended_at ? formatDateTime(t.ended_at) : "devam ediyor"}
                  {duration && ` (${duration})`}
                </p>
                <p className="text-sm text-slate-600">
                  Km: {t.start_km} → {t.end_km ?? "-"}
                  {t.km_driven !== null && ` (${t.km_driven} km)`} · Şarj: %{t.start_battery_pct} →{" "}
                  {t.end_battery_pct !== null ? `%${t.end_battery_pct}` : "-"}
                  {t.left_on_charge !== null && ` · ${t.left_on_charge ? "şarja takıldı" : "şarja takılmadı"}`}
                </p>
                {t.close_reason === "yeni_surucu" && (
                  <p className="mt-1 text-xs font-medium text-amber-700">
                    Otomatik kapandı: bitiş km ve şarj bilgisi eksik.
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      </main>
    </>
  );
}
