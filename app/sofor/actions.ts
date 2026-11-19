"use server";

import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { CHECKLIST } from "@/lib/checklist";
import { createClient } from "@/lib/supabase/server";

export type FormState = { error?: string } | undefined;

function toInt(v: FormDataEntryValue | null): number | null {
  const s = String(v ?? "").trim();
  if (!/^\d{1,7}$/.test(s)) return null;
  return Number(s);
}

// Şoför buggy'yi alır (km, şarj yüzdesi ve kontrol listesiyle).
export async function startTrip(
  buggyId: string,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireRole(["driver", "supervisor", "admin"]);

  const km = toInt(formData.get("km"));
  const pct = toInt(formData.get("sarj"));
  if (km === null) return { error: "Km değerini rakamla girin." };
  if (pct === null || pct > 100) {
    return { error: "Şarj yüzdesi 0 ile 100 arasında olmalı." };
  }

  const checklist: Record<string, boolean> = {};
  for (const item of CHECKLIST) {
    if (formData.get(`k_${item.key}`) !== "on") {
      return {
        error:
          "Tüm kontrol maddelerini işaretlemelisiniz. Sorun varsa buggy'yi almayın ve arıza bildirin.",
      };
    }
    checklist[item.key] = true;
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("start_trip", {
    p_buggy_id: buggyId,
    p_start_km: km,
    p_start_battery: pct,
    p_checklist: checklist,
  });
  if (error) return { error: error.message };

  redirect("/sofor");
}

// Şoför buggy'yi bırakır (bitiş km, şarj yüzdesi, şarja takıldı mı).
export async function endTrip(
  tripId: string,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireRole(["driver", "supervisor", "admin"]);

  const km = toInt(formData.get("km"));
  const pct = toInt(formData.get("sarj"));
  const charge = String(formData.get("sarjda") ?? "");
  const notes = String(formData.get("notes") ?? "").trim();

  if (km === null) return { error: "Bitiş km değerini rakamla girin." };
  if (pct === null || pct > 100) {
    return { error: "Şarj yüzdesi 0 ile 100 arasında olmalı." };
  }
  if (charge !== "evet" && charge !== "hayir") {
    return { error: "Buggy'yi şarja takıp takmadığınızı seçin." };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("end_trip", {
    p_trip_id: tripId,
    p_end_km: km,
    p_end_battery: pct,
    p_left_on_charge: charge === "evet",
    p_notes: notes || null,
  });
  if (error) return { error: error.message };

  redirect("/sofor?bildirim=birakildi");
}

// Arıza veya kaza kaydı.
export async function reportIncident(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const profile = await requireRole(["driver", "supervisor", "admin"]);

  const buggyId = String(formData.get("buggy_id") ?? "");
  const type = String(formData.get("type") ?? "");
  const description = String(formData.get("description") ?? "").trim();
  const unusable = formData.get("unusable") === "on";

  if (!buggyId) return { error: "Buggy seçin." };
  if (type !== "ariza" && type !== "kaza") {
    return { error: "Arıza mı kaza mı olduğunu seçin." };
  }
  if (!description) return { error: "Ne olduğunu kısaca yazın." };

  const supabase = await createClient();
  const { error } = await supabase.from("incidents").insert({
    buggy_id: buggyId,
    reported_by: profile.id,
    type,
    description,
    buggy_unusable: unusable,
  });
  if (error) return { error: `Kayıt eklenemedi: ${error.message}` };

  redirect("/sofor?bildirim=ariza");
}
