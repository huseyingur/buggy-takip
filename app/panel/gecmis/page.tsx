import Link from "next/link";
import { Header } from "@/components/header";
import { PhotoGrid, type GridPhoto } from "@/components/photo-grid";
import { requireRole } from "@/lib/auth";
import type { PhotoKind } from "@/lib/photos";
import { signedUrlMap } from "@/lib/photos-server";
import { BUGGY_TYPE_LABEL } from "@/lib/checklist";
import { dayRange, formatDateTime, formatDuration } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import { FixTripForm } from "./forms";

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
  "w-full rounded-lg border border-slate-300 bg-white min-h-11 px-3 py-2 text-base outline-none focus:border-sky-600";
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const metadata = { title: "Geçmiş" };

export default async function GecmisPage(props: PageProps<"/panel/gecmis">) {
  const profile = await requireRole(["admin", "supervisor"]);
  const sp = await props.searchParams;
  const buggy = typeof sp.buggy === "string" ? sp.buggy : "";
  const sofor = typeof sp.sofor === "string" ? sp.sofor : "";
  const gun = typeof sp.gun === "string" ? sp.gun : "";
  const eksik = sp.eksik === "1";
  const tripId = typeof sp.trip === "string" && UUID_RE.test(sp.trip) ? sp.trip : "";

  const supabase = await createClient();

  let query = supabase
    .from("trip_log")
    .select("*")
    .order("started_at", { ascending: false })
    .limit(200);
  if (tripId) query = query.eq("id", tripId);
  if (buggy) query = query.eq("buggy_code", buggy);
  if (sofor) query = query.eq("driver_name", sofor);
  if (eksik) query = query.not("ended_at", "is", null).is("end_km", null);
  const range = gun ? dayRange(gun) : null;
  if (range) query = query.gte("started_at", range.from).lt("started_at", range.to);

  const [{ data }, { data: buggies }, { data: drivers }, { count: eksikSayisi }] = await Promise.all([
    query,
    supabase.from("buggies").select("code").order("code"),
    supabase.from("profiles").select("full_name").eq("role", "driver").order("full_name"),
    supabase
      .from("trip_log")
      .select("id", { count: "exact", head: true })
      .not("ended_at", "is", null)
      .is("end_km", null),
  ]);

  const trips = (data ?? []) as Trip[];

  // Bu kayıtlara bağlı fotoğraflar (özel dosyalar için geçici görüntüleme bağlantısıyla)
  let photoRows: { trip_id: string; kind: PhotoKind; path: string }[] = [];
  if (trips.length > 0) {
    const { data: rows } = await supabase
      .from("photos")
      .select("trip_id, kind, path")
      .in("trip_id", trips.map((t) => t.id))
      .order("created_at");
    photoRows = (rows ?? []) as typeof photoRows;
  }
  const urls = await signedUrlMap(supabase, photoRows.map((p) => p.path));
  const photosByTrip = new Map<string, GridPhoto[]>();
  for (const p of photoRows) {
    const url = urls[p.path];
    if (!url) continue;
    photosByTrip.set(p.trip_id, [...(photosByTrip.get(p.trip_id) ?? []), { url, kind: p.kind }]);
  }

  return (
    <>
      <Header profile={profile} />
      <main className="mx-auto w-full max-w-5xl flex-1 space-y-5 px-4 py-6">
        <h1 className="text-xl font-bold">Kullanım geçmişi</h1>

        {(eksikSayisi ?? 0) > 0 && !eksik && (
          <Link
            href="/panel/gecmis?eksik=1"
            className="block rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm font-medium text-amber-900"
          >
            {eksikSayisi} kayıtta bitiş bilgisi eksik. Düzeltmek için tıklayın →
          </Link>
        )}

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
          <button type="submit" className="min-h-11 rounded-lg bg-sky-700 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-800">
            Filtrele
          </button>
          <label className="flex items-center gap-2 text-sm sm:col-span-4">
            <input type="checkbox" name="eksik" className="shrink-0" value="1" defaultChecked={eksik} />
            Sadece bitiş bilgisi eksik kayıtlar
          </label>
        </form>

        <p className="text-xs text-slate-500">
          {trips.length} kayıt gösteriliyor{trips.length === 200 && " (en yeni 200; filtreyle daraltın)"}.
          {(tripId || eksik) && (
            <>
              {" "}
              <Link href="/panel/gecmis" className="text-sky-700 underline">
                Filtreyi temizle
              </Link>
            </>
          )}
        </p>

        <ul className="space-y-2">
          {trips.map((t) => {
            const isOpen = !t.ended_at;
            const needsFix = isOpen || t.end_km === null;
            const duration = t.ended_at
              ? formatDuration((new Date(t.ended_at).getTime() - new Date(t.started_at).getTime()) / 3_600_000)
              : null;
            return (
              <li
                key={t.id}
                className={`rounded-xl border bg-white p-3 ${needsFix ? "border-amber-300" : "border-slate-200"}`}
              >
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
                {t.close_reason === "yeni_surucu" && t.end_km === null && (
                  <p className="mt-1 text-xs font-medium text-amber-700">
                    Otomatik kapandı: bitiş km ve şarj bilgisi eksik.
                  </p>
                )}

                <PhotoGrid photos={photosByTrip.get(t.id) ?? []} />

                {needsFix && (
                  <details className="mt-2 border-t border-slate-100 pt-2" open={Boolean(tripId)}>
                    <summary className="cursor-pointer text-sm font-semibold text-sky-700">
                      {isOpen ? "Açık kullanımı kapat" : "Eksik bilgiyi tamamla"}
                    </summary>
                    <FixTripForm tripId={t.id} startKm={t.start_km} isOpen={isOpen} />
                  </details>
                )}
              </li>
            );
          })}
        </ul>
      </main>
    </>
  );
}
