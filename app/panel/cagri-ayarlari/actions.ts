"use server";

import { revalidatePath } from "next/cache";
import { checkWrite, INVALID_INPUT, type ActionResult } from "@/lib/action-result";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export type SettingsState = { ok?: string; error?: string } | undefined;

const MODES = ["hepsine", "otomatik", "supervisor"];
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function minutes(raw: FormDataEntryValue | null): number | null {
  const n = Number(raw);
  return Number.isInteger(n) && n >= 1 && n <= 60 ? n : null;
}

// Dağıtım yöntemi ve süreleri kaydeder (yalnızca admin).
export async function saveSettings(_prev: SettingsState, formData: FormData): Promise<SettingsState> {
  await requireRole(["admin"]);

  const mode = String(formData.get("mode") ?? "");
  const assign = minutes(formData.get("assign_minutes"));
  const alert = minutes(formData.get("alert_minutes"));
  if (!MODES.includes(mode)) return { error: "Geçersiz dağıtım yöntemi." };
  if (assign === null || alert === null) return { error: "Süreler 1 ile 60 dakika arasında olmalı." };

  const supabase = await createClient();
  const rows = [
    { key: "ride_dispatch_mode", value: mode },
    { key: "ride_assign_minutes", value: String(assign) },
    { key: "ride_alert_minutes", value: String(alert) },
  ];
  for (const row of rows) {
    const failed = checkWrite(
      "saveSettings",
      await supabase.from("app_settings").update({ value: row.value }).eq("key", row.key).select("key"),
    );
    if (failed) return failed;
  }

  revalidatePath("/panel/cagri-ayarlari");
  revalidatePath("/panel/cagrilar");
  return { ok: "Ayarlar kaydedildi." };
}

export async function addStop(_prev: SettingsState, formData: FormData): Promise<SettingsState> {
  await requireRole(["admin"]);
  const name = String(formData.get("name") ?? "").trim();
  if (name.length < 1 || name.length > 60) return { error: "Durak adı 1-60 karakter olmalı." };

  const supabase = await createClient();
  const { data: last } = await supabase.from("stops").select("sort_order").order("sort_order", { ascending: false }).limit(1);
  const next = (last?.[0]?.sort_order ?? 0) + 1;

  const { error } = await supabase.from("stops").insert({ name, sort_order: next });
  if (error) return { error: /duplicate|unique/i.test(error.message) ? "Bu durak zaten var." : `Eklenemedi: ${error.message}` };

  revalidatePath("/panel/cagri-ayarlari");
  revalidatePath("/cagri");
  return { ok: `${name} eklendi.` };
}

// Durağı pasif yapar / yeniden aktif eder (geçmiş çağrılar bozulmasın diye silinmez).
export async function setStopActive(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  await requireRole(["admin"]);
  const id = String(formData.get("stop_id") ?? "");
  const active = String(formData.get("active") ?? "") === "true";
  if (!UUID_RE.test(id)) return { error: INVALID_INPUT };

  const supabase = await createClient();
  const failed = checkWrite("setStopActive", await supabase.from("stops").update({ is_active: active }).eq("id", id).select("id"));
  if (failed) return failed;
  revalidatePath("/panel/cagri-ayarlari");
  revalidatePath("/cagri");
}
