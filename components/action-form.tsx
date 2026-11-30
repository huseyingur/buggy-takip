"use client";

import { useActionState, type ComponentProps } from "react";
import type { ActionResult } from "@/lib/action-result";

type Props = Omit<ComponentProps<"form">, "action"> & {
  action: (prev: ActionResult, formData: FormData) => Promise<ActionResult>;
};

// Tek düğmelik formlar: işlem başarısız olursa hatayı formun altında gösterir.
export function ActionForm({ action, children, ...props }: Props) {
  const [state, formAction] = useActionState(action, undefined);
  return (
    <form action={formAction} {...props}>
      {children}
      {state?.error && (
        <p role="alert" className="notice notice-error mt-1 w-full basis-full text-sm">
          {state.error}
        </p>
      )}
    </form>
  );
}
