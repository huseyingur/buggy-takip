import Link from "next/link";
import { ActionForm } from "@/components/action-form";
import { BackLink } from "@/components/back-link";
import { Header } from "@/components/header";
import { groupAlertsByType } from "@/lib/alerts";
import { requireRole } from "@/lib/auth";
import { formatDateTime } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import { resolveAlert, resolveAlertsOfType } from "../actions";

type OpenAlert = {
  id: string;
  type: string;
  message: string;
  created_at: string;
  trip_id: string | null;
  incident_id: string | null;
};

const LIMIT = 500;

export const metadata = { title: "Açık uyarılar" };

export default async function UyarilarPage() {
  const profile = await requireRole(["admin", "supervisor"]);
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("alerts")
    .select("id, type, message, created_at, trip_id, incident_id")
    .is("resolved_at", null)
    .order("created_at", { ascending: false })
    .limit(LIMIT);

  if (error) console.error("panel uyarilar", error.code, error.message);
  const alerts = (data ?? []) as OpenAlert[];
  const groups = groupAlertsByType(alerts);

  return (
    <>
      <Header profile={profile} />
      <main id="icerik" className="mx-auto w-full max-w-5xl flex-1 space-y-6 px-4 py-6">
        <BackLink href="/panel">Panel</BackLink>
        <div>
          <h1 className="text-2xl font-bold">Açık uyarılar</h1>
          <p className="mt-1 text-sm text-slate-600">
            Çözülmemiş tüm uyarılar. Konu kapandıysa &quot;Çözüldü&quot; deyin; panelde yalnızca
            gerçekten açık olanlar kalsın. Bir uyarının arkasında gerçek bir sorun varsa önce
            ilgili kaydı düzeltin.
          </p>
        </div>

        {error && (
          <p role="alert" className="notice notice-warn">
            Uyarılar yüklenemedi. Sayfayı yenileyin.
          </p>
        )}

        {!error && groups.length === 0 && <p className="empty">Açık uyarı yok.</p>}

        {alerts.length >= LIMIT && (
          <p className="notice notice-warn">
            İlk {LIMIT} uyarı gösteriliyor; çözdükçe diğerleri görünür.
          </p>
        )}

        {groups.map((g) => (
          <section key={g.type} className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="eyebrow">
                {g.label} <span className="num text-slate-400">({g.items.length})</span>
              </h2>
              <ActionForm action={resolveAlertsOfType} className="flex flex-wrap items-center gap-2">
                <input type="hidden" name="type" value={g.type} />
                <button type="submit" className="btn btn-secondary btn-sm">
                  Hepsini çözüldü say
                </button>
              </ActionForm>
            </div>
            <ul className="space-y-2">
              {g.items.map((a) => (
                <li key={a.id} className="card flex items-start justify-between gap-3 p-3.5">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold">{a.message}</p>
                    <p className="num mt-0.5 text-xs text-slate-500">{formatDateTime(a.created_at)}</p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1.5">
                    {a.trip_id && (a.type === "otomatik_kapanma" || a.type === "uzun_kullanim") && (
                      <Link href={`/panel/gecmis?trip=${a.trip_id}`} className="btn btn-secondary btn-sm whitespace-nowrap">
                        Düzelt
                      </Link>
                    )}
                    {a.incident_id && (
                      <Link href="/panel/ariza" className="btn btn-secondary btn-sm whitespace-nowrap">
                        Arızalar
                      </Link>
                    )}
                    <form action={resolveAlert}>
                      <input type="hidden" name="alert_id" value={a.id} />
                      <button type="submit" className="btn btn-sm whitespace-nowrap">
                        Çözüldü
                      </button>
                    </form>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </main>
    </>
  );
}
