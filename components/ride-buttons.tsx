"use client";

import { useActionState } from "react";
import { rideAction, type RideActionState } from "@/app/sofor/ride-actions";

type Op = "accept" | "decline" | "pickup" | "complete";

const STYLE = {
  primary: "bg-sky-700 text-white hover:bg-sky-800",
  secondary: "border border-slate-300 bg-white text-slate-800 hover:bg-slate-100",
} as const;

function OpButton({ rideId, op, label, variant }: { rideId: string; op: Op; label: string; variant: keyof typeof STYLE }) {
  const [state, action, pending] = useActionState<RideActionState, FormData>(rideAction, undefined);
  return (
    <form action={action} className="flex-1">
      <input type="hidden" name="ride_id" value={rideId} />
      <input type="hidden" name="op" value={op} />
      <button
        type="submit"
        disabled={pending}
        className={`min-h-12 w-full rounded-xl px-4 py-2 text-base font-semibold disabled:opacity-60 ${STYLE[variant]}`}
      >
        {pending ? "..." : label}
      </button>
      {state?.error && (
        <p role="alert" className="mt-1 text-xs text-red-700">
          {state.error}
        </p>
      )}
    </form>
  );
}

// Şoförün çağrı kartındaki düğmeler (duruma göre).
export function RideButtons({ rideId, status }: { rideId: string; status: "bekliyor" | "atandi" | "kabul" | "alindi" }) {
  return (
    <div className="flex gap-2">
      {(status === "bekliyor" || status === "atandi") && (
        <>
          <OpButton rideId={rideId} op="accept" label="Kabul et" variant="primary" />
          <OpButton rideId={rideId} op="decline" label={status === "atandi" ? "Reddet" : "Geç"} variant="secondary" />
        </>
      )}
      {status === "kabul" && (
        <>
          <OpButton rideId={rideId} op="pickup" label="Misafiri aldım" variant="primary" />
          <OpButton rideId={rideId} op="complete" label="Tamamla" variant="secondary" />
        </>
      )}
      {status === "alindi" && <OpButton rideId={rideId} op="complete" label="Çağrıyı tamamla" variant="primary" />}
    </div>
  );
}
