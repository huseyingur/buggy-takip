"use client";

import { useActionState, useState } from "react";
import { PhotoPicker } from "@/components/photo-picker";
import { CHECKLIST } from "@/lib/checklist";
import {
  endTrip,
  reportIncident,
  startTrip,
  type FormState,
} from "./actions";

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-3 text-base outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-200";
const buttonClass =
  "w-full rounded-lg px-4 py-3 text-base font-semibold text-white disabled:opacity-60";

function ErrorBox({ state }: { state: FormState }) {
  if (!state?.error) return null;
  return (
    <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
      {state.error}
    </p>
  );
}

export function StartTripForm({ buggyId, userId }: { buggyId: string; userId: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(
    startTrip.bind(null, buggyId),
    undefined,
  );
  const [busy, setBusy] = useState(false);

  return (
    <form action={action} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="km" className="mb-1 block text-sm font-medium">
            Başlangıç km
          </label>
          <input id="km" name="km" required inputMode="numeric" pattern="[0-9]*" className={inputClass} />
        </div>
        <div>
          <label htmlFor="sarj" className="mb-1 block text-sm font-medium">
            Şarj yüzdesi (%)
          </label>
          <input id="sarj" name="sarj" required inputMode="numeric" pattern="[0-9]*" maxLength={3} className={inputClass} />
        </div>
      </div>

      <fieldset className="space-y-2 rounded-xl border border-slate-200 bg-white p-3">
        <legend className="px-1 text-sm font-semibold">Kontrol hatırlatması</legend>
        <p className="text-xs text-slate-500">
          Zorunlu değil. Almadan önce göz atın, kontrol ettiklerinizi işaretleyebilirsiniz.
        </p>
        {CHECKLIST.map((item) => (
          <label key={item.key} className="flex items-start gap-3 py-1.5">
            <input type="checkbox" name={`k_${item.key}`} className="mt-1 h-5 w-5 shrink-0" />
            <span className="text-base">{item.label}</span>
          </label>
        ))}
        <p className="pt-1 text-xs text-slate-500">
          Bir sorun fark ederseniz &quot;Arıza / kaza bildir&quot; bölümünden bildirin.
        </p>
      </fieldset>

      <PhotoPicker userId={userId} label="Buggy fotoğrafı (alırken)" onBusyChange={setBusy} />

      <ErrorBox state={state} />

      <button type="submit" disabled={pending || busy} className={`${buttonClass} bg-sky-700 hover:bg-sky-800`}>
        {busy ? "Fotoğraf yükleniyor..." : pending ? "Kaydediliyor..." : "Buggy'yi al"}
      </button>
    </form>
  );
}

export function EndTripForm({
  tripId,
  startKm,
  userId,
}: {
  tripId: string;
  startKm: number;
  userId: string;
}) {
  const [state, action, pending] = useActionState<FormState, FormData>(
    endTrip.bind(null, tripId),
    undefined,
  );
  const [busy, setBusy] = useState(false);

  return (
    <form action={action} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="km" className="mb-1 block text-sm font-medium">
            Bitiş km
          </label>
          <input id="km" name="km" required inputMode="numeric" pattern="[0-9]*" placeholder={`en az ${startKm}`} className={inputClass} />
        </div>
        <div>
          <label htmlFor="sarj" className="mb-1 block text-sm font-medium">
            Şarj yüzdesi (%)
          </label>
          <input id="sarj" name="sarj" required inputMode="numeric" pattern="[0-9]*" maxLength={3} className={inputClass} />
        </div>
      </div>

      <fieldset className="rounded-xl border border-slate-200 bg-white p-3">
        <legend className="px-1 text-sm font-semibold">Buggy şarja takıldı mı?</legend>
        <div className="grid grid-cols-2 gap-3 pt-1">
          <label className="flex items-center justify-center gap-2 rounded-lg border border-slate-300 py-3 text-base has-[:checked]:border-emerald-600 has-[:checked]:bg-emerald-50">
            <input type="radio" name="sarjda" value="evet" required />
            Evet, şarjda
          </label>
          <label className="flex items-center justify-center gap-2 rounded-lg border border-slate-300 py-3 text-base has-[:checked]:border-slate-600 has-[:checked]:bg-slate-100">
            <input type="radio" name="sarjda" value="hayir" required />
            Hayır
          </label>
        </div>
      </fieldset>

      <PhotoPicker userId={userId} label="Buggy fotoğrafı (bırakırken)" onBusyChange={setBusy} />

      <div>
        <label htmlFor="notes" className="mb-1 block text-sm font-medium">
          Not (isteğe bağlı)
        </label>
        <textarea id="notes" name="notes" rows={2} className={inputClass} />
      </div>

      <ErrorBox state={state} />

      <button type="submit" disabled={pending || busy} className={`${buttonClass} bg-emerald-700 hover:bg-emerald-800`}>
        {busy ? "Fotoğraf yükleniyor..." : pending ? "Kaydediliyor..." : "Buggy'yi bırak"}
      </button>
    </form>
  );
}

export function IncidentForm({
  buggies,
  defaultBuggyId,
  userId,
}: {
  buggies: { id: string; code: string }[];
  defaultBuggyId?: string;
  userId: string;
}) {
  const [state, action, pending] = useActionState<FormState, FormData>(
    reportIncident,
    undefined,
  );
  const [busy, setBusy] = useState(false);

  return (
    <form action={action} className="space-y-4">
      <div>
        <label htmlFor="buggy_id" className="mb-1 block text-sm font-medium">
          Buggy
        </label>
        <select id="buggy_id" name="buggy_id" required defaultValue={defaultBuggyId ?? ""} className={inputClass}>
          <option value="" disabled>
            Seçin
          </option>
          {buggies.map((b) => (
            <option key={b.id} value={b.id}>
              {b.code}
            </option>
          ))}
        </select>
      </div>

      <fieldset className="rounded-xl border border-slate-200 bg-white p-3">
        <legend className="px-1 text-sm font-semibold">Ne oldu?</legend>
        <div className="grid grid-cols-2 gap-3 pt-1">
          <label className="flex items-center justify-center gap-2 rounded-lg border border-slate-300 py-3 text-base has-[:checked]:border-amber-600 has-[:checked]:bg-amber-50">
            <input type="radio" name="type" value="ariza" required />
            Arıza
          </label>
          <label className="flex items-center justify-center gap-2 rounded-lg border border-slate-300 py-3 text-base has-[:checked]:border-red-600 has-[:checked]:bg-red-50">
            <input type="radio" name="type" value="kaza" required />
            Kaza
          </label>
        </div>
      </fieldset>

      <div>
        <label htmlFor="description" className="mb-1 block text-sm font-medium">
          Açıklama
        </label>
        <textarea id="description" name="description" rows={4} required className={inputClass} placeholder="Ne oldu, nerede oldu?" />
      </div>

      <PhotoPicker userId={userId} label="Fotoğraf (hasar / arıza)" onBusyChange={setBusy} />

      <label className="flex items-start gap-3">
        <input type="checkbox" name="unusable" className="mt-1 h-5 w-5 shrink-0" />
        <span className="text-base">
          Buggy kullanılamaz durumda
          <span className="block text-xs text-slate-500">
            Sadece buggy güvenle kullanılamıyorsa işaretleyin (fren, direksiyon vb.). Arka cam kırığı gibi küçük arızalarda işaretlemeyin. İşaretliyse buggy &quot;arızalı&quot; sayılır ve başka şoför alamaz.
          </span>
        </span>
      </label>

      <ErrorBox state={state} />

      <button type="submit" disabled={pending || busy} className={`${buttonClass} bg-red-700 hover:bg-red-800`}>
        {busy ? "Fotoğraf yükleniyor..." : pending ? "Gönderiliyor..." : "Bildir"}
      </button>
    </form>
  );
}
