"use client";

import { useActionState } from "react";
import type { PanelState } from "../actions";
import { cleanupOldPhotos } from "./actions";

export function CleanupForm({ disabled }: { disabled: boolean }) {
  const [state, action, pending] = useActionState<PanelState, FormData>(cleanupOldPhotos, undefined);

  return (
    <form action={action} className="space-y-2">
      <button
        type="submit"
        disabled={pending || disabled}
        onClick={(e) => {
          if (!confirm("60 günden eski alış/bırakış fotoğrafları kalıcı olarak silinecek. Devam edilsin mi?")) {
            e.preventDefault();
          }
        }}
        className="rounded-lg bg-red-700 px-4 py-2 font-semibold text-white hover:bg-red-800 disabled:opacity-50"
      >
        {pending ? "Siliniyor..." : "Eski fotoğrafları sil"}
      </button>
      {state?.error && <p role="alert" className="text-sm text-red-600">{state.error}</p>}
      {state?.ok && <p className="text-sm text-emerald-700">{state.ok}</p>}
    </form>
  );
}
