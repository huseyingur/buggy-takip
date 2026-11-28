"use client";

import { useActionState, useState } from "react";
import { createUser, resetSecret, type ActionState } from "./actions";

const inputClass =
  "input";

function Message({ state }: { state: ActionState }) {
  if (state?.error) {
    return (
      <p role="alert" className="notice notice-error">
        {state.error}
      </p>
    );
  }
  if (state?.ok) {
    return (
      <p className="notice notice-ok">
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
      className="card space-y-3 p-4"
    >
      <h2 className="font-semibold">Yeni kullanıcı ekle</h2>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="full_name">
            Ad soyad
          </label>
          <input id="full_name" name="full_name" required className={inputClass} />
        </div>
        <div>
          <label className="label" htmlFor="username">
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
          <label className="label" htmlFor="role">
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
          <label className="label" htmlFor="secret">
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
        className="btn btn-primary"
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
          className="input input-sm w-32"
        />
        <button
          type="submit"
          disabled={pending}
          className="btn btn-secondary btn-sm"
        >
          {pending ? "..." : "Sıfırla"}
        </button>
      </div>
      {state?.error && <p className="text-xs text-red-600">{state.error}</p>}
      {state?.ok && <p className="text-xs text-emerald-600">{state.ok}</p>}
    </form>
  );
}
