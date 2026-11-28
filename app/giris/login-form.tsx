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
        <label htmlFor="kullanici" className="label">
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
          className="input"
        />
      </div>

      <div>
        <label htmlFor="sifre" className="label">
          PIN / şifre
        </label>
        <input
          id="sifre"
          name="sifre"
          type="password"
          inputMode="text"
          autoComplete="current-password"
          required
          className="input tracking-widest"
        />
      </div>

      {state?.error && (
        <p role="alert" className="notice notice-error">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="btn btn-primary btn-lg"
      >
        {pending ? "Giriş yapılıyor..." : "Giriş yap"}
      </button>
    </form>
  );
}
