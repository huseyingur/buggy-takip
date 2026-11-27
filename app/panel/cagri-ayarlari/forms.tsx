"use client";

import { useActionState } from "react";
import { DISPATCH_MODES } from "@/lib/rides";
import { addStop, saveSettings, type SettingsState } from "./actions";

const inputClass =
  "min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-200";

function Message({ state }: { state: SettingsState }) {
  if (state?.error)
    return (
      <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
        {state.error}
      </p>
    );
  if (state?.ok)
    return (
      <p role="status" className="rounded-lg bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-800">
        {state.ok}
      </p>
    );
  return null;
}

export function SettingsForm({ mode, assignMinutes, alertMinutes }: { mode: string; assignMinutes: string; alertMinutes: string }) {
  const [state, action, pending] = useActionState<SettingsState, FormData>(saveSettings, undefined);

  return (
    <form action={action} className="space-y-4 rounded-xl border border-slate-200 bg-white p-4">
      <fieldset className="space-y-2">
        <legend className="mb-1 font-semibold">Dağıtım yöntemi</legend>
        {DISPATCH_MODES.map((m) => (
          <label key={m.key} className="flex cursor-pointer items-start gap-3 rounded-lg border border-slate-200 p-3 has-[:checked]:border-sky-600 has-[:checked]:bg-sky-50">
            <input type="radio" name="mode" value={m.key} defaultChecked={mode === m.key} className="mt-0.5 shrink-0" />
            <span>
              <span className="block font-medium">{m.label}</span>
              <span className="block text-sm text-slate-600">{m.desc}</span>
            </span>
          </label>
        ))}
        <p className="text-xs text-slate-500">Supervisor, hangi yöntem seçili olursa olsun bir çağrıyı elle atayabilir.</p>
      </fieldset>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="assign_minutes" className="mb-1 block text-sm font-medium">
            Otomatik atamada şoförün yanıt süresi (dk)
          </label>
          <input id="assign_minutes" name="assign_minutes" type="number" min={1} max={60} defaultValue={assignMinutes} required className={inputClass} />
        </div>
        <div>
          <label htmlFor="alert_minutes" className="mb-1 block text-sm font-medium">
            Kabul edilmeyen çağrıda supervisor uyarısı (dk)
          </label>
          <input id="alert_minutes" name="alert_minutes" type="number" min={1} max={60} defaultValue={alertMinutes} required className={inputClass} />
        </div>
      </div>

      <Message state={state} />
      <button
        type="submit"
        disabled={pending}
        className="min-h-11 rounded-lg bg-sky-700 px-5 font-semibold text-white hover:bg-sky-800 disabled:opacity-60"
      >
        {pending ? "Kaydediliyor..." : "Kaydet"}
      </button>
    </form>
  );
}

export function AddStopForm() {
  const [state, action, pending] = useActionState<SettingsState, FormData>(addStop, undefined);
  return (
    <form action={action} key={state?.ok ?? "yeni"} className="space-y-2">
      <label htmlFor="stop_name" className="block text-sm font-medium">
        Yeni durak
      </label>
      <div className="flex gap-2">
        <input id="stop_name" name="name" required maxLength={60} placeholder="örn. Spa" className={inputClass} />
        <button
          type="submit"
          disabled={pending}
          className="min-h-11 rounded-lg bg-sky-700 px-4 font-semibold text-white hover:bg-sky-800 disabled:opacity-60"
        >
          Ekle
        </button>
      </div>
      <Message state={state} />
    </form>
  );
}
