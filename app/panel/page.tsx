import { Header } from "@/components/header";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

const kutular = [
  { key: "kullanimda", label: "Kullanımda", color: "text-sky-700" },
  { key: "sarjda", label: "Şarjda", color: "text-amber-600" },
  { key: "arizali", label: "Arızalı", color: "text-red-600" },
  { key: "musait", label: "Müsait", color: "text-emerald-600" },
] as const;

export default async function PanelPage() {
  const profile = await requireRole(["admin", "supervisor"]);
  const supabase = await createClient();
  const { data: counts } = await supabase
    .from("dashboard_counts")
    .select("*")
    .single();

  return (
    <>
      <Header profile={profile} />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6">
        <h1 className="mb-4 text-xl font-bold">Panel</h1>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {kutular.map((k) => (
            <div key={k.key} className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-sm text-slate-500">{k.label}</p>
              <p className={`mt-1 text-3xl font-bold ${k.color}`}>
                {counts?.[k.key] ?? 0}
              </p>
            </div>
          ))}
        </div>

        <p className="mt-6 text-sm text-slate-600">
          Buggy listesi, şarj süreleri, uyarılar ve arıza/masraf ekranları
          sonraki adımlarda eklenecek.
        </p>
      </main>
    </>
  );
}
