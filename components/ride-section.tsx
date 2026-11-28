import { RideAlert } from "@/components/ride-alert";
import { RideButtons } from "@/components/ride-buttons";
import { formatDuration, formatTime, hoursSince, minutesAgoIso } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";

type Mine = {
  id: string;
  status: "atandi" | "kabul" | "alindi";
  passengers: number;
  has_luggage: boolean;
  note: string | null;
  created_at: string;
  stops: { name: string } | { name: string }[] | null;
};
type Available = { id: string; stop_name: string; passengers: number; has_luggage: boolean; note: string | null; created_at: string };

const one = <T,>(v: T | T[] | null): T | null => (Array.isArray(v) ? (v[0] ?? null) : v);

function Details({ passengers, luggage, note }: { passengers: number; luggage: boolean; note: string | null }) {
  return (
    <>
      <p className="text-sm">
        {passengers} kişi
        {luggage && <span className="badge ml-2 bg-violet-100 text-violet-900">Bagajlı</span>}
      </p>
      {note && <p className="whitespace-pre-wrap text-sm text-slate-700">Not: {note}</p>}
    </>
  );
}

// Şoförün (buggy almışken) göreceği "Çağrılar" bölümü.
export async function RideSection({ userId }: { userId: string }) {
  const supabase = await createClient();

  const [{ data: mineData }, { data: availData }, { data: cancelledData }] = await Promise.all([
    supabase
      .from("ride_requests")
      .select("id, status, passengers, has_luggage, note, created_at, stops(name)")
      .in("status", ["atandi", "kabul", "alindi"])
      .or(`assigned_to.eq.${userId},accepted_by.eq.${userId}`)
      .order("created_at"),
    supabase.rpc("available_rides"),
    supabase
      .from("ride_requests")
      .select("id, stops(name)")
      .eq("status", "iptal")
      .eq("accepted_by", userId)
      .gte("cancelled_at", minutesAgoIso(5)),
  ]);

  const mine = (mineData ?? []) as Mine[];
  const available = (availData ?? []) as Available[];
  const cancelled = (cancelledData ?? []) as { id: string; stops: { name: string } | { name: string }[] | null }[];
  const active = mine[0];

  const alertIds = [...mine.filter((m) => m.status === "atandi").map((m) => m.id), ...available.map((a) => a.id)];

  return (
    <section aria-labelledby="cagrilar" className="space-y-3">
      <h2 id="cagrilar" className="text-lg font-semibold">
        Çağrılar
      </h2>
      <RideAlert ids={alertIds} />

      {cancelled.map((c) => (
        <p key={c.id} role="status" className="notice notice-warn font-medium">
          Çağrı iptal edildi: {one(c.stops)?.name}
        </p>
      ))}

      {active && (
        <div className="card space-y-2 border-sky-600 p-4 shadow-[0_4px_16px_rgba(17,80,145,0.14)]">
          <p className="eyebrow !text-sky-800">
            {active.status === "atandi" ? "Size atandı" : active.status === "kabul" ? "Misafire gidin" : "Misafir alındı"}
          </p>
          <p className="text-2xl font-bold">{one(active.stops)?.name}</p>
          <Details passengers={active.passengers} luggage={active.has_luggage} note={active.note} />
          <p className="text-xs text-slate-500">Çağrı saati: {formatTime(active.created_at)}</p>
          <RideButtons rideId={active.id} status={active.status} />
        </div>
      )}

      {!active &&
        available.map((a) => (
          <div key={a.id} className="card space-y-2 border-amber-400 bg-amber-50/70 p-4">
            <p className="eyebrow !text-amber-900">
              Yeni çağrı · {formatDuration(hoursSince(a.created_at))}dir bekliyor
            </p>
            <p className="text-2xl font-bold">{a.stop_name}</p>
            <Details passengers={a.passengers} luggage={a.has_luggage} note={a.note} />
            <RideButtons rideId={a.id} status="bekliyor" />
          </div>
        ))}

      {!active && available.length === 0 && (
        <p className="notice notice-info">Şu an bekleyen çağrı yok.</p>
      )}
    </section>
  );
}
