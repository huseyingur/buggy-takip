"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { PanelState } from "../actions";

const TYPES = ["bagaj", "acik", "kapali"];

// Yeni buggy ekler (yalnızca admin).
export async function addBuggy(_prev: PanelState, formData: FormData): Promise<PanelState> {
  await requireRole(["admin"]);

  const code = String(formData.get("code") ?? "").trim().toUpperCase();
  const type = String(formData.get("type") ?? "");

  if (!/^[A-Z0-9][A-Z0-9 _-]{0,19}$/.test(code)) {
    return { error: "Kod 1-20 karakter olmalı (harf, rakam, tire). Örn. B-21" };
  }
  if (!TYPES.includes(type)) return { error: "Buggy tipini seçin." };

  const supabase = await createClient();
  const { error } = await supabase.from("buggies").insert({ code, type });
  if (error) {
    if (error.code === "23505") return { error: "Bu kodlu bir buggy zaten var." };
    return { error: `Eklenemedi: ${error.message}` };
  }

  revalidatePath("/panel/buggyler");
  revalidatePath("/panel");
  return { ok: `${code} eklendi.`, stamp: Date.now() };
}

// Buggy tipini değiştirir veya buggy'yi pasif/aktif yapar (yalnızca admin).
export async function updateBuggy(formData: FormData): Promise<void> {
  await requireRole(["admin"]);

  const id = String(formData.get("id") ?? "");
  if (!id) return;

  const supabase = await createClient();

  const type = formData.get("type");
  if (typeof type === "string" && TYPES.includes(type)) {
    await supabase.from("buggies").update({ type }).eq("id", id);
  }

  const active = formData.get("active");
  if (active === "true" || active === "false") {
    if (active === "false") {
      // Kullanımda veya şarjdaki buggy pasife alınamaz.
      const { data } = await supabase.from("buggies").select("status").eq("id", id).single();
      if (!data || data.status === "kullanimda" || data.status === "sarjda") return;
    }
    await supabase.from("buggies").update({ is_active: active === "true" }).eq("id", id);
  }

  revalidatePath("/panel/buggyler");
  revalidatePath("/panel");
}
