"use server";

import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/auth";
import { PHOTO_BUCKET } from "@/lib/photos";
import { createAdminClient } from "@/lib/supabase/admin";
import type { PanelState } from "../actions";

const KEEP_DAYS = 60;
const BATCH = 500;

// 60 günden eski ALIŞ/BIRAKIŞ fotoğraflarını siler (dosya + kayıt).
// Arıza/kaza fotoğraflarına dokunulmaz.
export async function cleanupOldPhotos(): Promise<PanelState> {
  await requireRole(["admin"]);

  const admin = createAdminClient();
  const cutoff = new Date(Date.now() - KEEP_DAYS * 86_400_000).toISOString();

  const { data: rows, error } = await admin
    .from("photos")
    .select("id, path")
    .in("kind", ["alis", "birakis"])
    .lt("created_at", cutoff)
    .limit(BATCH);
  if (error) return { error: `Liste alınamadı: ${error.message}` };
  if (!rows || rows.length === 0) return { ok: "Silinecek eski fotoğraf yok." };

  const { error: rmError } = await admin.storage.from(PHOTO_BUCKET).remove(rows.map((r) => r.path));
  if (rmError) return { error: `Dosyalar silinemedi: ${rmError.message}` };

  const { error: delError } = await admin
    .from("photos")
    .delete()
    .in("id", rows.map((r) => r.id));
  if (delError) return { error: `Kayıtlar silinemedi: ${delError.message}` };

  revalidatePath("/panel/depolama");
  const more = rows.length === BATCH ? " Daha fazlası var, düğmeye tekrar basın." : "";
  return { ok: `${rows.length} fotoğraf silindi.${more}`, stamp: Date.now() };
}
