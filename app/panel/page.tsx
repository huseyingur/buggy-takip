import Link from "next/link";
import { AutoRefresh } from "@/components/auto-refresh";
import { Header } from "@/components/header";
import { requireRole } from "@/lib/auth";
import { BUGGY_TYPE_LABEL } from "@/lib/checklist";
import { formatDateTime, formatDuration, hoursSince } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import { resolveAlert, stopCharging } from "./actions";

type Overview = {
  buggy_id: string;
  code: string;
  type: string;
  status: "musait" | "kullanimda" | "sarjda" | "arizali";
  driver_name: string | null;
  trip_started_at: string | null;
  charging_started_at: string | null;
  open_incidents: number;
};

const kutular = [
  { key: "kullanimda", label: "Kullanımda", color: "text-sky-700" },
  { key: "sarjda", label: "Şarjda", color: "text-amber-600" },
  { key: "arizali", label: "Arızalı", color: "text-red-600" },
  { key: "musait", label: "Müsait", color: "text-emerald-600" },
] as const;

const alertStyle: Record<string, string> = {
  yeni_ariza_kaza: "border-red-200 bg-red-50 text-red-900",
  otomatik_kapanma: "border-amber-200 bg-amber-50 text-amber-900",
  uzun_kullanim: "border-amber-200 bg-amber-50 text-amber-900",
  uzun_sarj: "border-amber-200 bg-amber-50 text-amber-900",
};

function Section({ title, count, children }: { title: string; count: number; children: React.ReactNode }) {
  if (count === 0) return null;
  return (
    <section className="space-y-2">
      <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
        {title} ({count})
      </h2>
      <div className="grid gap-2 sm:grid-cols-2">{children}</div>
    </section>
  );
}

function Card({ b, children }: { b: Overview; children?: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex items-baseline justify-between gap-2">
        <p className="text-lg font-bold">{b.code}</p>
        <p className="text-xs text-slate-500">{BUGGY_TYPE_LABEL[b.type]}</p>
      </div>
      {children}
      {b.open_incidents > 0 && (
        <p className="mt-2 text-xs font-medium text-red-700">{b.open_incidents} açık arıza/kaza kaydı</p>
      )}
    </div>
  );
}

export default async function PanelPage() {
  const profile = await requireRole(["admin", "supervisor"]);
  const supabase = await createClient();

  const [{ data: counts }, { data: alerts }, { data: overview }] = await Promise.all([
    supabase.from("dashboard_counts").select("*").single(),
    supabase
      .from("alerts")
      .select("id, type, message, created_at, trip_id")
      .is("resolved_at", null)
      .order("created_at", { ascending: false })
      .limit(50),
    supabase.from("buggy_overview").select("*").order("code"),
  ]);

  const list = (overview ?? []) as Overview[];
  const by = (s: Overview["status"]) => list.filter((b) => b.status === s);

  const sarjda = by("sarjda").sort(
    (a, b) =>
      new Date(a.charging_started_at ?? 0).getTime() - new Date(b.charging_started_at ?? 0).getTime(),
  );

  return (
    <>
      <Header profile={profile} />
      <AutoRefresh seconds={60} />
      <main className="mx-auto w-full max-w-5xl flex-1 space-y-6 px-4 py-6">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {kutular.map((k) => (
            <div key={k.key} className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-sm text-slate-500">{k.label}</p>
              <p className={`mt-1 text-3xl font-bold ${k.color}`}>{counts?.[k.key] ?? 0}</p>
            </div>
          ))}
        </div>

        {(alerts ?? []).length > 0 && (
          <section className="space-y-2">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
              Uyarılar ({alerts!.length})
            </h2>
            <ul className="space-y-2">
              {alerts!.map((a) => (
                <li
                  key={a.id}
                  className={`flex items-start justify-between gap-3 rounded-xl border p-3 ${alertStyle[a.type] ?? ""}`}
                >
                  <div className="min-w-0">
                    <p className="text-sm">{a.message}</p>
                    <p className="mt-0.5 text-xs opacity-70">{formatDateTime(a.created_at)}</p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1.5">
                    {a.trip_id && (a.type === "otomatik_kapanma" || a.type === "uzun_kullanim") && (
                      <Link
                        href={`/panel/gecmis?trip=${a.trip_id}`}
                        className="whitespace-nowrap rounded-lg bg-white/70 px-3 py-1 text-xs font-semibold underline"
                      >
                        Düzelt
                      </Link>
                    )}
                    <form action={resolveAlert}>
                      <input type="hidden" name="alert_id" value={a.id} />
                      <button
                        type="submit"
                        className="whitespace-nowrap rounded-lg border border-current px-3 py-1 text-xs font-semibold"
                      >
                        Çözüldü
                      </button>
                    </form>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}

        <Section title="Kullanımda" count={by("kullanimda").length}>
          {by("kullanimda").map((b) => (
            <Card key={b.buggy_id} b={b}>
              <p className="mt-1 text-sm font-medium text-sky-800">{b.driver_name}</p>
              {b.trip_started_at && (
                <p className="text-sm text-slate-600">
                  Alış: {formatDateTime(b.trip_started_at)} ({formatDuration(hoursSince(b.trip_started_at))})
                </p>
              )}
            </Card>
          ))}
        </Section>

        <Section title="Şarjda (en uzun bekleyen üstte)" count={sarjda.length}>
          {sarjda.map((b) => {
            const h = b.charging_started_at ? hoursSince(b.charging_started_at) : 0;
            const tone = h >= 12 ? "text-red-700" : h >= 8 ? "text-amber-700" : "text-slate-700";
            return (
              <Card key={b.buggy_id} b={b}>
                <p className={`mt-1 text-sm font-semibold ${tone}`}>{formatDuration(h)}dir şarjda</p>
                <p className="text-sm text-slate-600">Şarja konuldu: {formatDateTime(b.charging_started_at)}</p>
                <form action={stopCharging} className="mt-2">
                  <input type="hidden" name="buggy_id" value={b.buggy_id} />
                  <button
                    type="submit"
                    className="rounded-lg border border-slate-300 px-3 py-1 text-xs font-semibold hover:bg-slate-100"
                  >
                    Şarjdan çıkarıldı
                  </button>
                </form>
              </Card>
            );
          })}
        </Section>

        <Section title="Arızalı / kullanılamaz" count={by("arizali").length}>
          {by("arizali").map((b) => (
            <Card key={b.buggy_id} b={b} />
          ))}
        </Section>

        <Section title="Müsait" count={by("musait").length}>
          {by("musait").map((b) => (
            <Card key={b.buggy_id} b={b} />
          ))}
        </Section>

        {list.length === 0 && (
          <p className="text-sm text-slate-600">Henüz buggy tanımlı değil. Admin, Buggyler sayfasından ekleyebilir.</p>
        )}
      </main>
    </>
  );
}
