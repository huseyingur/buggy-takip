"use server";

import { revalidatePath } from "next/cache";
import { checkWrite, logWriteError } from "@/lib/action-result";
import { requireRole } from "@/lib/auth";
import { TIME_ZONE } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";

export type FixState = { error?: string; ok?: string } | undefined;

function toInt(v: FormDataEntryValue | null): number | null {
  const s = String(v ?? "").trim();
  if (!/^\d{1,7}$/.test(s)) return null;
  return Number(s);
}

// Supervisor/admin: açık kalmış kullanımı kapatır veya otomatik kapanan
// (bitiş km / şarj bilgisi eksik) kaydı tamamlar.
export async function fixTrip(
  tripId: string,
  _prev: FixState,
  formData: FormData,
): Promise<FixState> {
  const me = await requireRole(["admin", "supervisor"]);

  const km = toInt(formData.get("km"));
  const pct = toInt(formData.get("sarj"));
  const charge = String(formData.get("sarjda") ?? "");
  const note = String(formData.get("notes") ?? "").trim();

  if (km === null) return { error: "Bitiş km değerini rakamla girin." };
  if (pct === null || pct > 100) return { error: "Şarj yüzdesi 0 ile 100 arasında olmalı." };
  if (charge !== "evet" && charge !== "hayir") {
    return { error: "Şarja takılıp takılmadığını seçin." };
  }

  const supabase = await createClient();
  const { data: trip } = await supabase
    .from("trips")
    .select("id, start_km, ended_at, notes")
    .eq("id", tripId)
    .single();
  if (!trip) return { error: "Kayıt bulunamadı." };
  if (km < trip.start_km) {
    return { error: `Bitiş km, başlangıç km (${trip.start_km}) değerinden küçük olamaz.` };
  }

  const stamp = new Date().toLocaleDateString("tr-TR", { timeZone: TIME_ZONE });
  const fixNote = `Supervisor düzeltmesi: ${me.full_name}, ${stamp}${note ? ` - ${note}` : ""}`;

  if (!trip.ended_at) {
    // Hâlâ açık görünen kullanım: normal bırakma akışıyla kapat (şarja takıldıysa şarj süresi başlar).
    const { error } = await supabase.rpc("end_trip", {
      p_trip_id: tripId,
      p_end_km: km,
      p_end_battery: pct,
      p_left_on_charge: charge === "evet",
      p_notes: fixNote,
    });
    if (error) return { error: error.message };
  } else {
    // Otomatik kapanmış kayıt: eksik bilgileri tamamla. Şarj süresi hesabına katılmaz,
    // çünkü buggy'yi sonradan başka şoför almıştır.
    const { data, error } = await supabase
      .from("trips")
      .update({
        end_km: km,
        end_battery_pct: pct,
        left_on_charge: charge === "evet",
        notes: trip.notes ? `${trip.notes}\n${fixNote}` : fixNote,
      })
      .eq("id", tripId)
      .select("id");
    const failed = checkWrite("fixTrip", { data, error });
    if (failed) return failed;
  }

  // Bu kullanıma bağlı açık uyarıları çözüldü say.
  const { error: alertError } = await supabase
    .from("alerts")
    .update({ resolved_at: new Date().toISOString(), resolved_by: me.id })
    .eq("trip_id", tripId)
    .in("type", ["otomatik_kapanma", "uzun_kullanim"])
    .is("resolved_at", null);
  if (alertError) logWriteError("fixTrip", alertError);

  revalidatePath("/panel");
  revalidatePath("/panel/gecmis");
  return { ok: alertError ? "Kayıt düzeltildi, ancak bağlı uyarı kapatılamadı." : "Kayıt düzeltildi." };
}
