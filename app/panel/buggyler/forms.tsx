"use client";

import { useActionState } from "react";
import type { PanelState } from "../actions";
import { addBuggy } from "./actions";

const inputClass =
  "input";

export function AddBuggyForm() {
  const [state, action, pending] = useActionState<PanelState, FormData>(addBuggy, undefined);

  return (
    <form
      action={action}
      key={state?.stamp ?? "form"}
      className="card space-y-3 p-4"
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
          className="btn btn-primary"
        >
          {pending ? "Ekleniyor..." : "Ekle"}
        </button>
      </div>
      {state?.error && <p role="alert" className="notice notice-error">{state.error}</p>}
      {state?.ok && <p className="notice notice-ok">{state.ok}</p>}
    </form>
  );
}
