import { ActionForm } from "@/components/action-form";
import { Header } from "@/components/header";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { setStopActive } from "./actions";
import { AddStopForm, SettingsForm } from "./forms";

export const metadata = { title: "Çağrı Ayarları" };

export default async function CagriAyarlariPage() {
  const profile = await requireRole(["admin"]);
  const supabase = await createClient();

  const [{ data: settings }, { data: stops }] = await Promise.all([
    supabase.from("app_settings").select("key, value"),
    supabase.from("stops").select("id, name, is_active").order("sort_order").order("name"),
  ]);
  const get = (key: string, fallback: string) => settings?.find((s) => s.key === key)?.value ?? fallback;

  return (
    <>
      <Header profile={profile} />
      <main id="icerik" className="mx-auto w-full max-w-3xl flex-1 space-y-6 px-4 py-6">
        <h1 className="page-title">Çağrı ayarları</h1>

        <SettingsForm
          mode={get("ride_dispatch_mode", "hepsine")}
          assignMinutes={get("ride_assign_minutes", "2")}
          alertMinutes={get("ride_alert_minutes", "3")}
        />

        <section className="card space-y-3 p-4">
          <h2 className="font-semibold">Duraklar</h2>
          <ul className="divide-y divide-slate-100">
            {(stops ?? []).map((s) => (
              <li key={s.id} className="flex items-center justify-between gap-3 py-2">
                <span className={s.is_active ? "font-medium" : "text-slate-400 line-through"}>
                  {s.name}
                  {!s.is_active && <span className="ml-2 text-xs no-underline">pasif</span>}
                </span>
                <ActionForm action={setStopActive}>
                  <input type="hidden" name="stop_id" value={s.id} />
                  <input type="hidden" name="active" value={String(!s.is_active)} />
                  <button
                    type="submit"
                    className="btn btn-secondary btn-sm"
                  >
                    {s.is_active ? "Pasif yap" : "Aktif yap"}
                  </button>
                </ActionForm>
              </li>
            ))}
          </ul>
          <AddStopForm />
          <p className="text-xs text-slate-500">Duraklar geçmiş çağrılar bozulmasın diye silinmez, pasif yapılır.</p>
        </section>
      </main>
    </>
  );
}
