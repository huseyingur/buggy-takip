"use client";

import { useActionState } from "react";
import { addExpense, type PanelState } from "../actions";

const inputClass =
  "input";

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
          className="btn btn-primary"
        >
          {pending ? "..." : "Masraf ekle"}
        </button>
      </div>
      {state?.error && <p className="text-xs text-red-600">{state.error}</p>}
      {state?.ok && <p className="text-xs text-emerald-600">{state.ok}</p>}
    </form>
  );
}
