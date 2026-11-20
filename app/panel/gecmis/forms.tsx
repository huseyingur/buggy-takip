"use client";

import { useActionState } from "react";
import { fixTrip, type FixState } from "./actions";

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-sm outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-200";

export function FixTripForm({
  tripId,
  startKm,
  isOpen,
}: {
  tripId: string;
  startKm: number;
  isOpen: boolean;
}) {
  const [state, action, pending] = useActionState<FixState, FormData>(
    fixTrip.bind(null, tripId),
    undefined,
  );

  return (
    <form action={action} className="space-y-3 pt-2">
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="mb-1 block text-xs font-medium">Bitiş km</label>
          <input name="km" required inputMode="numeric" pattern="[0-9]*" placeholder={`en az ${startKm}`} className={inputClass} />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium">Şarj yüzdesi (%)</label>
          <input name="sarj" required inputMode="numeric" pattern="[0-9]*" maxLength={3} className={inputClass} />
        </div>
      </div>

      <fieldset className="flex flex-wrap items-center gap-4 text-sm">
        <legend className="mb-1 text-xs font-medium">Şarja takıldı mı?</legend>
        <label className="flex items-center gap-1.5">
          <input type="radio" name="sarjda" value="evet" required /> Evet
        </label>
        <label className="flex items-center gap-1.5">
          <input type="radio" name="sarjda" value="hayir" required /> Hayır
        </label>
      </fieldset>

      <input name="notes" placeholder="Not (isteğe bağlı)" className={inputClass} />

      {!isOpen && (
        <p className="text-xs text-slate-500">
          Bu kayıt daha önce otomatik kapandı. Girdiğiniz bilgiler kayda eklenir, şarj süresi hesabına katılmaz.
        </p>
      )}

      {state?.error && <p role="alert" className="text-xs text-red-600">{state.error}</p>}
      {state?.ok && <p className="text-xs text-emerald-600">{state.ok}</p>}

      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-sky-700 px-4 py-1.5 text-sm font-semibold text-white hover:bg-sky-800 disabled:opacity-60"
      >
        {pending ? "Kaydediliyor..." : isOpen ? "Kullanımı kapat" : "Kaydı tamamla"}
      </button>
    </form>
  );
}
