"use client";

import { useActionState } from "react";
import { addExpense, type PanelState } from "../actions";

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white min-h-11 px-3 py-2 text-base outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-200";

export function AddExpenseForm({ incidentId, today }: { incidentId: string; today: string }) {
  const [state, action, pending] = useActionState<PanelState, FormData>(
    addExpense.bind(null, incidentId),
    undefined,
  );

  return (
    <form action={action} key={state?.stamp ?? "form"} className="space-y-2">
      <div className="grid gap-2 sm:grid-cols-[7rem_1fr_9rem_auto]">
        <input
          name="amount"
          required
          inputMode="decimal"
          placeholder="Tutar (TL)"
          autoComplete="off"
          className={inputClass}
        />
        <input name="description" placeholder="Açıklama (parça, işçilik...)" className={inputClass} />
        <input name="expense_date" type="date" required defaultValue={today} className={inputClass} />
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-sky-700 min-h-11 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-800 disabled:opacity-60"
        >
          {pending ? "..." : "Masraf ekle"}
        </button>
      </div>
      {state?.error && <p className="text-xs text-red-600">{state.error}</p>}
      {state?.ok && <p className="text-xs text-emerald-600">{state.ok}</p>}
    </form>
  );
}
