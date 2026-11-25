import Link from "next/link";
import { Header } from "@/components/header";
import { requireRole } from "@/lib/auth";
import { BUGGY_STATUS_LABEL } from "@/lib/checklist";
import { createClient } from "@/lib/supabase/server";
import { updateBuggy } from "./actions";
import { AddBuggyForm } from "./forms";

export const metadata = { title: "Buggyler" };

export default async function BuggylerPage() {
  const profile = await requireRole(["admin"]);
  const supabase = await createClient();

  const { data: buggies } = await supabase
    .from("buggies")
    .select("id, code, type, status, is_active")
    .order("code");

  return (
    <>
      <Header profile={profile} />
      <main className="mx-auto w-full max-w-5xl flex-1 space-y-5 px-4 py-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-xl font-bold">Buggyler</h1>
          <Link
            href="/panel/buggyler/qr"
            className="rounded-lg border border-sky-600 px-4 py-2 text-sm font-semibold text-sky-700 hover:bg-sky-50"
          >
            QR etiketlerini yazdır
          </Link>
        </div>

        <AddBuggyForm />

        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <ul className="divide-y divide-slate-100">
            {(buggies ?? []).map((b) => (
              <li key={b.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className={`text-lg font-bold ${b.is_active ? "" : "text-slate-400 line-through"}`}>{b.code}</p>
                  <p className="text-sm text-slate-500">
                    {b.is_active ? BUGGY_STATUS_LABEL[b.status] : "Pasif"}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <form action={updateBuggy} className="flex gap-2">
                    <input type="hidden" name="id" value={b.id} />
                    <select
                      name="type"
                      defaultValue={b.type}
                      className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-sm"
                    >
                      <option value="bagaj">Bagaj buggy</option>
                      <option value="acik">Açık buggy</option>
                      <option value="kapali">Kapalı buggy</option>
                    </select>
                    <button type="submit" className="rounded-lg border border-slate-300 min-h-10 px-3 py-1.5 text-sm font-medium hover:bg-slate-100">
                      Tipi kaydet
                    </button>
                  </form>

                  <form action={updateBuggy}>
                    <input type="hidden" name="id" value={b.id} />
                    <input type="hidden" name="active" value={String(!b.is_active)} />
                    <button type="submit" className="rounded-lg border border-slate-300 min-h-10 px-3 py-1.5 text-sm font-medium hover:bg-slate-100">
                      {b.is_active ? "Pasif yap" : "Aktif yap"}
                    </button>
                  </form>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </>
  );
}
