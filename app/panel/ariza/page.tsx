import Link from "next/link";
import { Header } from "@/components/header";
import { PhotoGrid, type GridPhoto } from "@/components/photo-grid";
import { requireRole } from "@/lib/auth";
import type { PhotoKind } from "@/lib/photos";
import { signedUrlMap } from "@/lib/photos-server";
import { formatDateTime, formatMoney } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import { deleteExpense, setIncidentStatus, setIncidentUnusable } from "../actions";
import { AddExpenseForm } from "./forms";

type Expense = { id: string; amount: number; description: string | null; expense_date: string };
type Incident = {
  id: string;
  type: "ariza" | "kaza";
  description: string;
  status: "acik" | "serviste" | "kapandi";
  buggy_unusable: boolean;
  occurred_at: string;
  closed_at: string | null;
  buggies: { code: string } | { code: string }[] | null;
  profiles: { full_name: string } | { full_name: string }[] | null;
  expenses: Expense[] | null;
};

const statusLabel = { acik: "Açık", serviste: "Serviste", kapandi: "Kapandı" } as const;
const statusStyle = {
  acik: "bg-red-100 text-red-800",
  serviste: "bg-amber-100 text-amber-800",
  kapandi: "bg-emerald-100 text-emerald-800",
} as const;

const filters = [
  { key: "aktif", label: "Devam eden" },
  { key: "kapandi", label: "Kapanan" },
  { key: "hepsi", label: "Hepsi" },
] as const;

const one = <T,>(v: T | T[] | null): T | null => (Array.isArray(v) ? (v[0] ?? null) : v);

export const metadata = { title: "Arıza / Kaza" };

export default async function ArizaPage(props: PageProps<"/panel/ariza">) {
  const profile = await requireRole(["admin", "supervisor"]);
  const { durum } = await props.searchParams;
  const filter = typeof durum === "string" && filters.some((f) => f.key === durum) ? durum : "aktif";

  const supabase = await createClient();
  let query = supabase
    .from("incidents")
    .select(
      "id, type, description, status, buggy_unusable, occurred_at, closed_at, buggies(code), profiles(full_name), expenses(id, amount, description, expense_date)",
    )
    .order("occurred_at", { ascending: false })
    .limit(200);
  if (filter === "aktif") query = query.in("status", ["acik", "serviste"]);
  if (filter === "kapandi") query = query.eq("status", "kapandi");

  const [{ data }, { data: totals }] = await Promise.all([
    query,
    supabase.from("buggy_expense_totals").select("code, total_expense").gt("total_expense", 0).order("total_expense", { ascending: false }),
  ]);

  const incidents = (data ?? []) as Incident[];

  let photoRows: { incident_id: string; kind: PhotoKind; path: string }[] = [];
  if (incidents.length > 0) {
    const { data: rows } = await supabase
      .from("photos")
      .select("incident_id, kind, path")
      .in("incident_id", incidents.map((i) => i.id))
      .order("created_at");
    photoRows = (rows ?? []) as typeof photoRows;
  }
  const urls = await signedUrlMap(supabase, photoRows.map((p) => p.path));
  const photosByIncident = new Map<string, GridPhoto[]>();
  for (const p of photoRows) {
    const url = urls[p.path];
    if (!url) continue;
    photosByIncident.set(p.incident_id, [...(photosByIncident.get(p.incident_id) ?? []), { url, kind: p.kind }]);
  }
  const today = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Istanbul" });

  return (
    <>
      <Header profile={profile} />
      <main className="mx-auto w-full max-w-5xl flex-1 space-y-5 px-4 py-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-xl font-bold">Arıza / Kaza kayıtları</h1>
          <Link
            href="/sofor/ariza"
            className="rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white hover:bg-red-800"
          >
            + Arıza / kaza gir
          </Link>
        </div>

        <div className="flex gap-2">
          {filters.map((f) => (
            <Link
              key={f.key}
              href={`/panel/ariza?durum=${f.key}`}
              className={`inline-flex min-h-10 items-center rounded-full px-4 text-sm font-medium ${
                filter === f.key ? "bg-sky-700 text-white" : "border border-slate-300 bg-white"
              }`}
            >
              {f.label}
            </Link>
          ))}
        </div>

        {(totals ?? []).length > 0 && (
          <details className="rounded-xl border border-slate-200 bg-white p-4">
            <summary className="-my-2 cursor-pointer py-2 text-sm font-semibold">Buggy başına toplam masraf</summary>
            <ul className="mt-3 grid gap-1 text-sm sm:grid-cols-2">
              {totals!.map((t) => (
                <li key={t.code} className="flex justify-between border-b border-slate-100 py-1">
                  <span>{t.code}</span>
                  <span className="font-medium">{formatMoney(Number(t.total_expense))}</span>
                </li>
              ))}
            </ul>
          </details>
        )}

        {incidents.length === 0 && <p className="text-sm text-slate-600">Bu filtrede kayıt yok.</p>}

        <ul className="space-y-3">
          {incidents.map((i) => {
            const buggy = one(i.buggies);
            const reporter = one(i.profiles);
            const expenses = i.expenses ?? [];
            const total = expenses.reduce((s, e) => s + Number(e.amount), 0);
            return (
              <li key={i.id} className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <p className="text-lg font-bold">{buggy?.code}</p>
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${i.type === "kaza" ? "bg-red-100 text-red-800" : "bg-amber-100 text-amber-800"}`}>
                      {i.type === "kaza" ? "Kaza" : "Arıza"}
                    </span>
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusStyle[i.status]}`}>
                      {statusLabel[i.status]}
                    </span>
                    {i.buggy_unusable && i.status !== "kapandi" && (
                      <span className="text-xs font-medium text-red-700">kullanılamaz</span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500">
                    {formatDateTime(i.occurred_at)} · {reporter?.full_name}
                    {i.closed_at && ` · kapanış: ${formatDateTime(i.closed_at)}`}
                  </p>
                </div>

                <p className="whitespace-pre-wrap text-sm">{i.description}</p>
                <PhotoGrid photos={photosByIncident.get(i.id) ?? []} />

                <div className="flex flex-wrap gap-2">
                  {(["acik", "serviste", "kapandi"] as const).map((s) => (
                    <form action={setIncidentStatus} key={s}>
                      <input type="hidden" name="incident_id" value={i.id} />
                      <input type="hidden" name="status" value={s} />
                      <button
                        type="submit"
                        disabled={i.status === s}
                        className="rounded-lg border border-slate-300 min-h-10 px-3 py-1.5 text-sm font-semibold hover:bg-slate-100 disabled:border-sky-600 disabled:bg-sky-50 disabled:text-sky-800"
                      >
                        {statusLabel[s]}
                      </button>
                    </form>
                  ))}
                  {i.status !== "kapandi" && (
                    <form action={setIncidentUnusable} className="ml-auto">
                      <input type="hidden" name="incident_id" value={i.id} />
                      <input type="hidden" name="unusable" value={i.buggy_unusable ? "false" : "true"} />
                      <button
                        type="submit"
                        className={`rounded-lg min-h-10 px-3 py-1.5 text-sm font-semibold ${
                          i.buggy_unusable
                            ? "border border-emerald-600 text-emerald-800 hover:bg-emerald-50"
                            : "border border-red-600 text-red-700 hover:bg-red-50"
                        }`}
                      >
                        {i.buggy_unusable ? "Buggy'yi tekrar kullanıma aç" : "Buggy'yi pasif yap"}
                      </button>
                    </form>
                  )}
                </div>

                <div className="space-y-2 border-t border-slate-100 pt-3">
                  <p className="text-sm font-semibold">
                    Masraflar {expenses.length > 0 && <span className="font-normal text-slate-600">· Toplam {formatMoney(total)}</span>}
                  </p>
                  {expenses.length > 0 && (
                    <ul className="space-y-1 text-sm">
                      {expenses.map((e) => (
                        <li key={e.id} className="flex items-center justify-between gap-3">
                          <span className="min-w-0 truncate">
                            {e.expense_date.split("-").reverse().join(".")} · {e.description ?? "-"}
                          </span>
                          <span className="flex items-center gap-3">
                            <span className="font-medium">{formatMoney(Number(e.amount))}</span>
                            <form action={deleteExpense}>
                              <input type="hidden" name="expense_id" value={e.id} />
                              <button type="submit" className="min-h-10 px-2 text-sm text-red-700 hover:underline">
                                sil
                              </button>
                            </form>
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                  <AddExpenseForm incidentId={i.id} today={today} />
                </div>
              </li>
            );
          })}
        </ul>
      </main>
    </>
  );
}
