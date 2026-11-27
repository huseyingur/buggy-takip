"use client";

import { useActionState, useState } from "react";
import { createUser, resetSecret, type ActionState } from "./actions";

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-200";

function Message({ state }: { state: ActionState }) {
  if (state?.error) {
    return (
      <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
        {state.error}
      </p>
    );
  }
  if (state?.ok) {
    return (
      <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
        {state.ok}
      </p>
    );
  }
  return null;
}

export function CreateUserForm() {
  const [state, action, pending] = useActionState<ActionState, FormData>(
    createUser,
    undefined,
  );
  const [role, setRole] = useState("driver");

  return (
    <form
      action={action}
      key={state?.ok ?? "form"}
      className="space-y-3 rounded-xl border border-slate-200 bg-white p-4"
    >
      <h2 className="font-semibold">Yeni kullanıcı ekle</h2>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-medium" htmlFor="full_name">
            Ad soyad
          </label>
          <input id="full_name" name="full_name" required className={inputClass} />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium" htmlFor="username">
            Kullanıcı adı
          </label>
          <input
            id="username"
            name="username"
            required
            autoCapitalize="none"
            autoCorrect="off"
            placeholder="örn. sofor07"
            className={inputClass}
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium" htmlFor="role">
            Rol
          </label>
          <select
            id="role"
            name="role"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className={inputClass}
          >
            <option value="driver">Şoför</option>
            <option value="supervisor">Supervisor</option>
            <option value="reception">Resepsiyon</option>
          </select>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium" htmlFor="secret">
            {role === "driver" ? "PIN (6 rakam)" : "Şifre (en az 8 karakter)"}
          </label>
          <input
            id="secret"
            name="secret"
            required
            inputMode={role === "driver" ? "numeric" : "text"}
            pattern={role === "driver" ? "[0-9]{6}" : undefined}
            maxLength={role === "driver" ? 6 : 72}
            autoComplete="off"
            className={inputClass}
          />
        </div>
      </div>

      <Message state={state} />

      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-sky-700 px-4 py-2 font-semibold text-white hover:bg-sky-800 disabled:opacity-60"
      >
        {pending ? "Ekleniyor..." : "Ekle"}
      </button>
    </form>
  );
}

export function ResetSecretForm({
  userId,
  role,
}: {
  userId: string;
  role: string;
}) {
  const [state, action, pending] = useActionState<ActionState, FormData>(
    resetSecret.bind(null, userId),
    undefined,
  );
  const isDriver = role === "driver";

  return (
    <form action={action} className="space-y-1">
      <div className="flex gap-2">
        <input
          name="secret"
          required
          autoComplete="off"
          inputMode={isDriver ? "numeric" : "text"}
          pattern={isDriver ? "[0-9]{6}" : undefined}
          maxLength={isDriver ? 6 : 72}
          placeholder={isDriver ? "Yeni PIN" : "Yeni şifre"}
          className="w-32 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-sm outline-none focus:border-sky-600"
        />
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg border border-slate-300 min-h-10 px-3 py-1.5 text-sm font-medium hover:bg-slate-100 disabled:opacity-60"
        >
          {pending ? "..." : "Sıfırla"}
        </button>
      </div>
      {state?.error && <p className="text-xs text-red-600">{state.error}</p>}
      {state?.ok && <p className="text-xs text-emerald-600">{state.ok}</p>}
    </form>
  );
}
