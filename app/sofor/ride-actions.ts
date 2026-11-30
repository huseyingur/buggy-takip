"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export type RideActionState = { error?: string } | undefined;

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const OPS = { accept: "accept_ride", decline: "decline_ride", pickup: "pickup_ride", complete: "complete_ride" } as const;

// Şoförün çağrı işlemleri: kabul, reddet/geç, misafiri aldım, tamamla.
export async function rideAction(_prev: RideActionState, formData: FormData): Promise<RideActionState> {
  await requireRole(["driver"]);

  const op = String(formData.get("op") ?? "") as keyof typeof OPS;
  const id = String(formData.get("ride_id") ?? "");
  if (!(op in OPS) || !UUID_RE.test(id)) return { error: "Geçersiz işlem." };

  const supabase = await createClient();
  const { error } = await supabase.rpc(OPS[op], { p_id: id });
  revalidatePath("/sofor");
  revalidatePath("/panel");
  revalidatePath("/panel/cagrilar");
  revalidatePath("/cagri");
  return error ? { error: error.message } : undefined;
}
