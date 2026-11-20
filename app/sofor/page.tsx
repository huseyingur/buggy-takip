import Link from "next/link";
import { Header } from "@/components/header";
import { requireRole } from "@/lib/auth";
import { BUGGY_STATUS_LABEL, BUGGY_TYPE_LABEL } from "@/lib/checklist";
import { createClient } from "@/lib/supabase/server";
import { EndTripForm } from "./forms";

const statusStyle: Record<string, string> = {
  musait: "bg-emerald-100 text-emerald-800",
  kullanimda: "bg-sky-100 text-sky-800",
  sarjda: "bg-amber-100 text-amber-800",
  arizali: "bg-red-100 text-red-800",
};

const notices: Record<string, string> = {
  birakildi: "Buggy bırakıldı, teşekkürler.",
  ariza: "Bildiriminiz alındı. Supervisor bilgilendirildi.",
};

function formatTime(iso: string) {
  return new Date(iso).toLocaleString("tr-TR", {
    timeZone: "Europe/Istanbul",
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default async function SoforPage(props: PageProps<"/sofor">) {
  const profile = await requireRole(["driver", "supervisor", "admin"]);
  const { bildirim } = await props.searchParams;
  const notice = typeof bildirim === "string" ? notices[bildirim] : undefined;

  const supabase = await createClient();

  // Şoförün üzerinde açık kullanım var mı?
  const { data: openTrip } = await supabase
    .from("trips")
    .select("id, buggy_id, started_at, start_km, start_battery_pct, buggies(code, type)")
    .eq("driver_id", profile.id)
    .is("ended_at", null)
    .maybeSingle();

  const buggyRel = openTrip
    ? Array.isArray(openTrip.buggies)
      ? openTrip.buggies[0]
      : openTrip.buggies
    : null;

  const { data: buggies } = openTrip
    ? { data: null }
    : await supabase
        .from("buggies")
        .select("id, code, type, status")
        .eq("is_active", true)
        .order("code");

  return (
    <>
      <Header profile={profile} />
      <main className="mx-auto w-full max-w-md flex-1 space-y-5 px-4 py-6">
        {notice && (
          <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
            {notice}
          </p>
        )}

        {openTrip ? (
          <>
            <section className="rounded-xl border border-sky-200 bg-sky-50 p-4">
              <p className="text-sm text-sky-800">Şu an kullandığınız buggy</p>
              <p className="text-2xl font-bold">{buggyRel?.code}</p>
              <p className="text-sm text-slate-600">
                {BUGGY_TYPE_LABEL[buggyRel?.type ?? ""] ?? ""} · Alış: {formatTime(openTrip.started_at)} ·
                Başlangıç: {openTrip.start_km} km, %{openTrip.start_battery_pct}
              </p>
            </section>

            <section>
              <h2 className="mb-3 text-lg font-semibold">Buggy&apos;yi bırak</h2>
              <EndTripForm tripId={openTrip.id} startKm={openTrip.start_km} userId={profile.id} />
            </section>

            <Link
              href={`/sofor/ariza?buggy=${openTrip.buggy_id}`}
              className="block rounded-lg border border-red-300 py-3 text-center font-semibold text-red-700 hover:bg-red-50"
            >
              Arıza / kaza bildir
            </Link>
          </>
        ) : (
          <>
            <Link
              href="/sofor/tara"
              className="block rounded-xl bg-sky-700 py-4 text-center text-lg font-semibold text-white hover:bg-sky-800"
            >
              QR okut
            </Link>

            <h1 className="text-xl font-bold">veya listeden seçin</h1>

            <ul className="space-y-2">
              {(buggies ?? []).map((b) => {
                const disabled = b.status === "arizali";
                const body = (
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-lg font-bold">{b.code}</p>
                      <p className="text-sm text-slate-500">{BUGGY_TYPE_LABEL[b.type]}</p>
                    </div>
                    <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyle[b.status]}`}>
                      {BUGGY_STATUS_LABEL[b.status]}
                    </span>
                  </div>
                );
                return (
                  <li key={b.id}>
                    {disabled ? (
                      <div className="rounded-xl border border-slate-200 bg-slate-100 p-4 opacity-60">{body}</div>
                    ) : (
                      <Link href={`/sofor/al/${b.id}`} className="block rounded-xl border border-slate-200 bg-white p-4 hover:border-sky-500">
                        {body}
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>

            <KullanimdaNotu buggies={buggies} />

            <Link
              href="/sofor/ariza"
              className="block rounded-lg border border-red-300 py-3 text-center font-semibold text-red-700 hover:bg-red-50"
            >
              Arıza / kaza bildir
            </Link>
          </>
        )}
      </main>
    </>
  );
}

function KullanimdaNotu({ buggies }: { buggies: { status: string }[] | null }) {
  if (!buggies?.some((b) => b.status === "kullanimda")) return null;
  return (
    <p className="text-xs text-slate-500">
      &quot;Kullanımda&quot; görünen bir buggy&apos;yi alırsanız, önceki kullanım otomatik kapanır ve
      supervisor&apos;a uyarı gider.
    </p>
  );
}
