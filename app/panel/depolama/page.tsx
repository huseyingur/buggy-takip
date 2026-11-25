import { Header } from "@/components/header";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { CleanupForm } from "./forms";

const FREE_LIMIT_BYTES = 1_000_000_000; // Supabase ücretsiz plan: yaklaşık 1 GB dosya depolama

export const metadata = { title: "Depolama" };

export default async function DepolamaPage() {
  const profile = await requireRole(["admin"]);
  const supabase = await createClient();

  const { data } = await supabase.from("photo_stats").select("*").single();
  const total = Number(data?.total_count ?? 0);
  const bytes = Number(data?.total_bytes ?? 0);
  const old = Number(data?.old_trip_count ?? 0);
  const percent = Math.min(100, Math.round((bytes / FREE_LIMIT_BYTES) * 100));

  return (
    <>
      <Header profile={profile} />
      <main className="mx-auto w-full max-w-3xl flex-1 space-y-5 px-4 py-6">
        <h1 className="text-xl font-bold">Fotoğraf depolama</h1>

        <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-baseline justify-between">
            <p className="text-3xl font-bold">{(bytes / 1_000_000).toFixed(1)} MB</p>
            <p className="text-sm text-slate-500">{total} fotoğraf</p>
          </div>
          <div className="h-3 overflow-hidden rounded-full bg-slate-100">
            <div
              className={`h-full ${percent >= 80 ? "bg-red-500" : percent >= 60 ? "bg-amber-500" : "bg-emerald-500"}`}
              style={{ width: `${percent}%` }}
            />
          </div>
          <p className="text-xs text-slate-500">
            Ücretsiz Supabase planında yaklaşık 1 GB dosya alanı vardır (kullanılan: %{percent}). Bu sayı yalnızca
            uygulamanın yüklediği fotoğrafları gösterir.
          </p>
        </section>

        <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
          <h2 className="font-semibold">Eski kayıtları temizle</h2>
          <p className="text-sm text-slate-600">
            60 günden eski <strong>alış/bırakış</strong> fotoğrafları: <strong>{old}</strong>. Arıza ve kaza
            fotoğrafları hiçbir zaman otomatik silinmez. Silme geri alınamaz. Alanı doldurmamak için ayda bir
            çalıştırmanız yeterlidir.
          </p>
          <CleanupForm disabled={old === 0} />
        </section>
      </main>
    </>
  );
}
