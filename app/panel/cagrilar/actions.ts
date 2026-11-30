"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export type AssignState = { error?: string } | undefined;

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Supervisor çağrıyı bir şoföre elle atar (dağıtım modundan bağımsız).
export async function assignRide(_prev: AssignState, formData: FormData): Promise<AssignState> {
  await requireRole(["admin", "supervisor"]);
  const rideId = String(formData.get("ride_id") ?? "");
  const driverId = String(formData.get("driver_id") ?? "");
  if (!UUID_RE.test(rideId)) return { error: "Geçersiz çağrı." };
  if (!UUID_RE.test(driverId)) return { error: "Lütfen bir şoför seçin." };

  const supabase = await createClient();
  const { error } = await supabase.rpc("assign_ride", { p_id: rideId, p_driver: driverId });
  if (error) return { error: error.message };

  revalidatePath("/panel");
  revalidatePath("/panel/cagrilar");
  revalidatePath("/sofor");
  return undefined;
}
