import type { SupabaseClient } from "@supabase/supabase-js";
import { logWriteError } from "@/lib/action-result";
import { PHOTO_BUCKET, type PhotoKind, type UploadedPhoto } from "@/lib/photos";

// Yüklenmiş fotoğrafları bir kullanıma veya arıza kaydına bağlar. Başarısızsa false döner.
export async function savePhotos(
  supabase: SupabaseClient,
  userId: string,
  kind: PhotoKind,
  parent: { trip_id?: string; incident_id?: string },
  photos: UploadedPhoto[],
): Promise<boolean> {
  if (photos.length === 0) return true;
  const { error } = await supabase.from("photos").insert(
    photos.map((p) => ({
      kind,
      path: p.path,
      size_bytes: p.size,
      uploaded_by: userId,
      ...parent,
    })),
  );
  if (error) logWriteError("savePhotos", error);
  return !error;
}

// Özel dosyalar için 1 saatlik görüntüleme bağlantıları üretir.
export async function signedUrlMap(
  supabase: SupabaseClient,
  paths: string[],
): Promise<Record<string, string>> {
  if (paths.length === 0) return {};
  const { data } = await supabase.storage.from(PHOTO_BUCKET).createSignedUrls(paths, 3600);
  const map: Record<string, string> = {};
  for (const d of data ?? []) {
    if (d.path && d.signedUrl) map[d.path] = d.signedUrl;
  }
  return map;
}
