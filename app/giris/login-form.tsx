"use client";

import { useActionState } from "react";
import { login, type LoginState } from "./actions";

export function LoginForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState<LoginState, FormData>(
    login,
    undefined,
  );

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="next" value={next ?? ""} />
      <div>
        <label htmlFor="kullanici" className="mb-1 block text-sm font-medium">
          Kullanıcı adı
        </label>
        <input
          id="kullanici"
          name="kullanici"
          type="text"
          autoComplete="username"
          autoCapitalize="none"
          autoCorrect="off"
          required
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-3 text-base outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-200"
        />
      </div>

      <div>
        <label htmlFor="sifre" className="mb-1 block text-sm font-medium">
          PIN / şifre
        </label>
        <input
          id="sifre"
          name="sifre"
          type="password"
          inputMode="text"
          autoComplete="current-password"
          required
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-3 text-base tracking-widest outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-200"
        />
      </div>

      {state?.error && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-lg bg-sky-700 px-4 py-3 text-base font-semibold text-white transition hover:bg-sky-800 disabled:opacity-60"
      >
        {pending ? "Giriş yapılıyor..." : "Giriş yap"}
      </button>
    </form>
  );
}
