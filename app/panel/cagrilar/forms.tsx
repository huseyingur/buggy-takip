"use client";

import { useActionState } from "react";
import { assignRide, type AssignState } from "./actions";

type Driver = { id: string; full_name: string; buggy_code: string };

export function AssignForm({ rideId, drivers }: { rideId: string; drivers: Driver[] }) {
  const [state, action, pending] = useActionState<AssignState, FormData>(assignRide, undefined);

  if (drivers.length === 0) {
    return <p className="text-sm text-slate-600">Atanabilecek müsait şoför yok (buggy almış ve boşta olmalı).</p>;
  }

  return (
    <form action={action} className="space-y-1">
      <input type="hidden" name="ride_id" value={rideId} />
      <div className="flex gap-2">
        <label className="sr-only" htmlFor={`drv-${rideId}`}>
          Şoför seç
        </label>
        <select
          id={`drv-${rideId}`}
          name="driver_id"
          defaultValue=""
          required
          className="min-h-11 min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 text-base"
        >
          <option value="" disabled>
            Şoför seçin
          </option>
          {drivers.map((d) => (
            <option key={d.id} value={d.id}>
              {d.full_name} ({d.buggy_code})
            </option>
          ))}
        </select>
        <button
          type="submit"
          disabled={pending}
          className="min-h-11 rounded-lg bg-sky-700 px-4 text-sm font-semibold text-white hover:bg-sky-800 disabled:opacity-60"
        >
          {pending ? "..." : "Ata"}
        </button>
      </div>
      {state?.error && (
        <p role="alert" className="text-sm text-red-700">
          {state.error}
        </p>
      )}
    </form>
  );
}
