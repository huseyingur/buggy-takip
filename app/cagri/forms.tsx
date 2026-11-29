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
    <form action={action} className="card space-y-5 p-4">
      <input type="hidden" name="stop" value={stop} />
      <input type="hidden" name="passengers" value={passengers} />

      <fieldset>
        <legend className="label">Alınacak durak</legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {stops.map((s) => (
            <button
              key={s.id}
              type="button"
              aria-pressed={stop === s.id}
              onClick={() => setStop(s.id)}
              className={`min-h-16 rounded-2xl border-[3px] px-3 py-2 text-base font-extrabold transition duration-150 active:scale-[0.98] ${
                stop === s.id
                  ? "border-accent bg-brand text-white shadow-md"
                  : "border-white bg-sky-50 text-slate-900 hover:border-sky-400"
              }`}
            >
              {s.name}
            </button>
          ))}
        </div>
      </fieldset>

      <div>
        <p className="label">Kişi sayısı</p>
        <div className="flex items-center gap-4">
          <button
            type="button"
            aria-label="Kişi sayısını azalt"
            onClick={() => setPassengers((p) => Math.max(1, p - 1))}
            className="h-14 w-14 rounded-2xl bg-brand text-3xl font-bold text-white shadow-sm transition hover:bg-sky-900 active:scale-95"
          >
            −
          </button>
          <span aria-live="polite" className="num w-10 text-center text-2xl font-bold">
            {passengers}
          </span>
          <button
            type="button"
            aria-label="Kişi sayısını artır"
            onClick={() => setPassengers((p) => Math.min(12, p + 1))}
            className="h-14 w-14 rounded-2xl bg-brand text-3xl font-bold text-white shadow-sm transition hover:bg-sky-900 active:scale-95"
          >
            +
          </button>
        </div>
      </div>

      <label className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border border-slate-300 bg-white px-3 py-2 transition has-[:checked]:border-sky-600 has-[:checked]:bg-sky-50">
        <input type="checkbox" name="luggage" className="shrink-0" />
        <span className="font-medium">Bagajlı</span>
      </label>

      <div>
        <label htmlFor="note" className="label">
          Not (isteğe bağlı)
        </label>
        <textarea
          id="note"
          name="note"
          rows={2}
          maxLength={300}
          placeholder="örn. Oda 214, yaşlı misafir"
          className="input"
        />
      </div>

      {state?.error && (
        <p role="alert" className="notice notice-error">
          {state.error}
        </p>
      )}
      {state?.ok && (
        <p role="status" className="notice notice-ok font-medium">
          {state.ok}
        </p>
      )}

      <button
        type="submit"
        disabled={pending || !stop}
        className="btn btn-accent btn-lg min-h-16 !text-xl !font-extrabold"
      >
        {pending ? "Gönderiliyor..." : "Buggy Çağır"}
      </button>
      {!stop && <p className="-mt-3 text-center text-xs text-slate-500">Önce alınacak durağı seçin.</p>}
    </form>
  );
}
