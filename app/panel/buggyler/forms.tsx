"use client";

import { useActionState } from "react";
import type { PanelState } from "../actions";
import { addBuggy } from "./actions";

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-200";

export function AddBuggyForm() {
  const [state, action, pending] = useActionState<PanelState, FormData>(addBuggy, undefined);

  return (
    <form
      action={action}
      key={state?.stamp ?? "form"}
      className="space-y-3 rounded-xl border border-slate-200 bg-white p-4"
    >
      <h2 className="font-semibold">Yeni buggy ekle</h2>
      <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
        <input name="code" required placeholder="Kod (örn. B-21)" autoCapitalize="characters" className={inputClass} />
        <select name="type" required defaultValue="" className={inputClass}>
          <option value="" disabled>Tip seçin</option>
          <option value="bagaj">Bagaj buggy</option>
          <option value="acik">Açık buggy</option>
          <option value="kapali">Kapalı buggy</option>
        </select>
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-sky-700 px-4 py-2 font-semibold text-white hover:bg-sky-800 disabled:opacity-60"
        >
          {pending ? "Ekleniyor..." : "Ekle"}
        </button>
      </div>
      {state?.error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{state.error}</p>}
      {state?.ok && <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{state.ok}</p>}
    </form>
  );
}
