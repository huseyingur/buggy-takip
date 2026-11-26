"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export type PanelState = { error?: string; ok?: string; stamp?: number } | undefined;

// Uyarıyı "çözüldü" olarak işaretler.
// Uyarıları bu kullanıcı için "görüldü" işaretler (diğer supervisorlar kendi ekranında görmeye devam eder).
export async function markAlertsSeen(ids: string[]): Promise<void> {
  const me = await requireRole(["admin", "supervisor"]);
  const valid = ids.filter((i) => /^[0-9a-f-]{36}$/i.test(i)).slice(0, 100);
  if (valid.length === 0) return;

  const supabase = await createClient();
  await supabase
    .from("alert_reads")
    .upsert(valid.map((alert_id) => ({ alert_id, user_id: me.id })), { onConflict: "alert_id,user_id", ignoreDuplicates: true });
}

export async function resolveAlert(formData: FormData): Promise<void> {
  const me = await requireRole(["admin", "supervisor"]);
  const id = String(formData.get("alert_id") ?? "");
  if (!id) return;

  const supabase = await createClient();
  await supabase
    .from("alerts")
    .update({ resolved_at: new Date().toISOString(), resolved_by: me.id })
    .eq("id", id);

  revalidatePath("/panel");
}

// Buggy'yi şarjdan çıkarılmış olarak işaretler (çıkış anındaki şarj yüzdesiyle).
export async function stopCharging(formData: FormData): Promise<void> {
  await requireRole(["admin", "supervisor"]);
  const buggyId = String(formData.get("buggy_id") ?? "");
  const raw = String(formData.get("sarj") ?? "").trim();
  if (!buggyId || !/^\d{1,3}$/.test(raw) || Number(raw) > 100) return;

  const supabase = await createClient();
  await supabase.rpc("stop_charging", { p_buggy_id: buggyId, p_battery: Number(raw) });

  revalidatePath("/panel");
  revalidatePath("/sofor");
}

// Arıza/kaza kaydının durumunu değiştirir (açık / serviste / kapandı).
export async function setIncidentStatus(formData: FormData): Promise<void> {
  await requireRole(["admin", "supervisor"]);
  const id = String(formData.get("incident_id") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!id || !["acik", "serviste", "kapandi"].includes(status)) return;

  const supabase = await createClient();
  await supabase.from("incidents").update({ status }).eq("id", id);

  revalidatePath("/panel");
  revalidatePath("/panel/ariza");
}

// Arızanın "kullanıma engel" durumunu değiştirir (buggy'yi pasif yapar / tekrar kullanıma açar).
export async function setIncidentUnusable(formData: FormData): Promise<void> {
  await requireRole(["admin", "supervisor"]);
  const id = String(formData.get("incident_id") ?? "");
  const value = String(formData.get("unusable") ?? "");
  if (!id || (value !== "true" && value !== "false")) return;

  const supabase = await createClient();
  await supabase.from("incidents").update({ buggy_unusable: value === "true" }).eq("id", id);

  revalidatePath("/panel");
  revalidatePath("/panel/ariza");
  revalidatePath("/sofor");
}

// "1.250,50" veya "1250.50" biçimindeki tutarı sayıya çevirir.
function parseAmount(raw: string): number | null {
  let s = raw.trim().replace(/\s/g, "");
  if (!s) return null;
  if (s.includes(",")) s = s.replace(/\./g, "").replace(",", ".");
  if (!/^\d+(\.\d{1,2})?$/.test(s)) return null;
  const n = Number(s);
  return Number.isFinite(n) && n <= 10_000_000 ? n : null;
}

// Arıza/kaza kaydına masraf ekler.
export async function addExpense(
  incidentId: string,
  _prev: PanelState,
  formData: FormData,
): Promise<PanelState> {
  const me = await requireRole(["admin", "supervisor"]);

  const amount = parseAmount(String(formData.get("amount") ?? ""));
  const description = String(formData.get("description") ?? "").trim();
  const date = String(formData.get("expense_date") ?? "");

  if (amount === null) return { error: "Tutarı rakamla girin (örn. 1250 veya 1.250,50)." };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return { error: "Tarih seçin." };

  const supabase = await createClient();
  const { error } = await supabase.from("expenses").insert({
    incident_id: incidentId,
    amount,
    description: description || null,
    expense_date: date,
    created_by: me.id,
  });
  if (error) return { error: `Masraf eklenemedi: ${error.message}` };

  revalidatePath("/panel/ariza");
  return { ok: "Masraf eklendi.", stamp: Date.now() };
}

export async function deleteExpense(formData: FormData): Promise<void> {
  await requireRole(["admin", "supervisor"]);
  const id = String(formData.get("expense_id") ?? "");
  if (!id) return;

  const supabase = await createClient();
  await supabase.from("expenses").delete().eq("id", id);

  revalidatePath("/panel/ariza");
}
