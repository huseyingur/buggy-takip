"use client";

import { useActionState, useState } from "react";
import { createRide, type RideFormState } from "./actions";

type Stop = { id: string; name: string };

export function RideForm({ stops }: { stops: Stop[] }) {
  const [state, action, pending] = useActionState<RideFormState, FormData>(createRide, undefined);

  // Gönderim başarılı olunca form (ve seçimler) sıfırlanır.
  return <RideFormBody key={state?.stamp ?? "yeni"} stops={stops} state={state} action={action} pending={pending} />;
}

function RideFormBody({
  stops,
  state,
  action,
  pending,
}: {
  stops: Stop[];
  state: RideFormState;
  action: (formData: FormData) => void;
  pending: boolean;
}) {
  const [stop, setStop] = useState("");
  const [passengers, setPassengers] = useState(1);

  return (
    <form action={action} className="space-y-5 rounded-xl border border-slate-200 bg-white p-4">
      <input type="hidden" name="stop" value={stop} />
      <input type="hidden" name="passengers" value={passengers} />

      <fieldset>
        <legend className="mb-2 text-sm font-semibold">Alınacak durak</legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {stops.map((s) => (
            <button
              key={s.id}
              type="button"
              aria-pressed={stop === s.id}
              onClick={() => setStop(s.id)}
              className={`min-h-14 rounded-xl border-2 px-3 py-2 text-base font-semibold ${
                stop === s.id
                  ? "border-sky-700 bg-sky-700 text-white"
                  : "border-slate-300 bg-white text-slate-800 hover:border-sky-500"
              }`}
            >
              {s.name}
            </button>
          ))}
        </div>
      </fieldset>

      <div>
        <p className="mb-2 text-sm font-semibold">Kişi sayısı</p>
        <div className="flex items-center gap-4">
          <button
            type="button"
            aria-label="Kişi sayısını azalt"
            onClick={() => setPassengers((p) => Math.max(1, p - 1))}
            className="h-12 w-12 rounded-xl border-2 border-slate-300 text-2xl font-bold hover:border-sky-500"
          >
            −
          </button>
          <span aria-live="polite" className="w-10 text-center text-2xl font-bold">
            {passengers}
          </span>
          <button
            type="button"
            aria-label="Kişi sayısını artır"
            onClick={() => setPassengers((p) => Math.min(12, p + 1))}
            className="h-12 w-12 rounded-xl border-2 border-slate-300 text-2xl font-bold hover:border-sky-500"
          >
            +
          </button>
        </div>
      </div>

      <label className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border border-slate-300 px-3 py-2">
        <input type="checkbox" name="luggage" className="shrink-0" />
        <span className="font-medium">Bagajlı</span>
      </label>

      <div>
        <label htmlFor="note" className="mb-1 block text-sm font-semibold">
          Not (isteğe bağlı)
        </label>
        <textarea
          id="note"
          name="note"
          rows={2}
          maxLength={300}
          placeholder="örn. Oda 214, yaşlı misafir"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-base outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-200"
        />
      </div>

      {state?.error && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.error}
        </p>
      )}
      {state?.ok && (
        <p role="status" className="rounded-lg bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-800">
          {state.ok}
        </p>
      )}

      <button
        type="submit"
        disabled={pending || !stop}
        className="min-h-12 w-full rounded-xl bg-sky-700 px-4 py-3 text-lg font-bold text-white hover:bg-sky-800 disabled:opacity-50"
      >
        {pending ? "Gönderiliyor..." : "Buggy Çağır"}
      </button>
      {!stop && <p className="-mt-3 text-center text-xs text-slate-500">Önce alınacak durağı seçin.</p>}
    </form>
  );
}
