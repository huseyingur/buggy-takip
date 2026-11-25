"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { CHECKLIST } from "@/lib/checklist";
import { PHOTO_REQUIRED, parsePhotos } from "@/lib/photos";
import { savePhotos } from "@/lib/photos-server";
import { createClient } from "@/lib/supabase/server";

export type FormState = { error?: string } | undefined;

const PHOTO_ERROR = "Fotoğraf bilgisi geçersiz. Sayfayı yenileyip tekrar deneyin.";

function toInt(v: FormDataEntryValue | null): number | null {
  const s = String(v ?? "").trim();
  if (!/^\d{1,7}$/.test(s)) return null;
  return Number(s);
}

// Şoför buggy'yi alır (km, şarj yüzdesi, kontrol hatırlatması ve isteğe bağlı fotoğraflarla).
export async function startTrip(
  buggyId: string,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const profile = await requireRole(["driver", "supervisor", "admin"]);

  const km = toInt(formData.get("km"));
  const pct = toInt(formData.get("sarj"));
  if (km === null) return { error: "Km değerini rakamla girin." };
  if (pct === null || pct > 100) {
    return { error: "Şarj yüzdesi 0 ile 100 arasında olmalı." };
  }

  const photos = parsePhotos(formData.get("photos"), profile.id);
  if (photos === null) return { error: PHOTO_ERROR };
  if (PHOTO_REQUIRED.alis && photos.length === 0) {
    return { error: "Buggy'nin en az bir fotoğrafını çekin." };
  }

  // Kontrol listesi zorunlu değil, hatırlatıcıdır. İşaretlenen/işaretlenmeyen kayda geçer.
  const checklist: Record<string, boolean> = {};
  for (const item of CHECKLIST) {
    checklist[item.key] = formData.get(`k_${item.key}`) === "on";
  }

  const supabase = await createClient();
  const { data: tripId, error } = await supabase.rpc("start_trip", {
    p_buggy_id: buggyId,
    p_start_km: km,
    p_start_battery: pct,
    p_checklist: checklist,
  });
  if (error) return { error: error.message };

  if (typeof tripId === "string") {
    await savePhotos(supabase, profile.id, "alis", { trip_id: tripId }, photos);
  }

  redirect("/sofor");
}

// Şoför buggy'yi bırakır (bitiş km, şarj yüzdesi, şarja takıldı mı, isteğe bağlı fotoğraf).
export async function endTrip(
  tripId: string,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const profile = await requireRole(["driver", "supervisor", "admin"]);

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

  const photos = parsePhotos(formData.get("photos"), profile.id);
  if (photos === null) return { error: PHOTO_ERROR };
  if (PHOTO_REQUIRED.birakis && photos.length === 0) {
    return { error: "Buggy'nin en az bir fotoğrafını çekin." };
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

  await savePhotos(supabase, profile.id, "birakis", { trip_id: tripId }, photos);

  redirect("/sofor?bildirim=birakildi");
}

// Şoför (veya supervisor) buggy'yi şarjdan çıkarır, çıkış anındaki şarj yüzdesini girer.
export async function stopChargingByDriver(formData: FormData): Promise<void> {
  await requireRole(["driver", "supervisor", "admin"]);
  const buggyId = String(formData.get("buggy_id") ?? "");
  const raw = String(formData.get("sarj") ?? "").trim();
  if (!buggyId || !/^\d{1,3}$/.test(raw) || Number(raw) > 100) return;

  const supabase = await createClient();
  await supabase.rpc("stop_charging", { p_buggy_id: buggyId, p_battery: Number(raw) });

  revalidatePath("/sofor");
  revalidatePath("/panel");
}

// Arıza veya kaza kaydı (isteğe bağlı fotoğraflarla).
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

  const photos = parsePhotos(formData.get("photos"), profile.id);
  if (photos === null) return { error: PHOTO_ERROR };
  if (PHOTO_REQUIRED.ariza && photos.length === 0) {
    return { error: "En az bir fotoğraf ekleyin." };
  }

  const supabase = await createClient();
  const { data: incident, error } = await supabase
    .from("incidents")
    .insert({
      buggy_id: buggyId,
      reported_by: profile.id,
      type,
      description,
      buggy_unusable: unusable,
    })
    .select("id")
    .single();
  if (error || !incident) {
    return { error: `Kayıt eklenemedi: ${error?.message ?? "bilinmeyen hata"}` };
  }

  await savePhotos(supabase, profile.id, "ariza", { incident_id: incident.id }, photos);

  redirect(profile.role === "driver" ? "/sofor?bildirim=ariza" : "/panel/ariza");
}
