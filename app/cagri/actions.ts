"use server";

import { revalidatePath } from "next/cache";
import { INVALID_INPUT, logWriteError, type ActionResult } from "@/lib/action-result";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export type RideFormState = { ok?: string; error?: string; stamp?: number } | undefined;

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function refresh() {
  revalidatePath("/cagri");
  revalidatePath("/panel");
  revalidatePath("/panel/cagrilar");
  revalidatePath("/sofor");
}

// Yeni buggy çağrısı oluşturur (resepsiyon, supervisor, admin).
export async function createRide(_prev: RideFormState, formData: FormData): Promise<RideFormState> {
  await requireRole(["reception", "supervisor", "admin"]);

  const stop = String(formData.get("stop") ?? "");
  const passengers = Number(formData.get("passengers"));
  const luggage = formData.get("luggage") === "on";
  const note = String(formData.get("note") ?? "").trim().slice(0, 300);

  if (!UUID_RE.test(stop)) return { error: "Lütfen alınacak durağı seçin." };
  if (!Number.isInteger(passengers) || passengers < 1 || passengers > 12) {
    return { error: "Kişi sayısı 1 ile 12 arasında olmalı." };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("create_ride", {
    p_stop_id: stop,
    p_passengers: passengers,
    p_luggage: luggage,
    p_note: note || null,
  });
  if (error) return { error: error.message };

  refresh();
  return { ok: "Çağrı gönderildi.", stamp: Date.now() };
}

// Çağrıyı iptal eder (çağrıyı açan kişi veya supervisor/admin).
export async function cancelRide(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  await requireRole(["reception", "supervisor", "admin"]);
  const id = String(formData.get("ride_id") ?? "");
  if (!UUID_RE.test(id)) return { error: INVALID_INPUT };

  const supabase = await createClient();
  const { error } = await supabase.rpc("cancel_ride", { p_id: id, p_reason: null });
  if (error) {
    logWriteError("cancelRide", error);
    return { error: error.message };
  }
  refresh();
}
