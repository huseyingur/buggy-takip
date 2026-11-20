export const PHOTO_BUCKET = "buggy-photos";
export const MAX_PHOTOS = 4;
export const MAX_PHOTO_BYTES = 2_000_000;

// Fotoğraf zorunlu mu? İstediğiniz adım için true yapın.
export const PHOTO_REQUIRED = { alis: false, birakis: false, ariza: false } as const;

export type PhotoKind = "alis" | "birakis" | "ariza";

export const PHOTO_KIND_LABEL: Record<PhotoKind, string> = {
  alis: "Alış",
  birakis: "Bırakış",
  ariza: "Arıza/kaza",
};

export type UploadedPhoto = { path: string; size: number };

// Formdan gelen fotoğraf listesini doğrular. Geçersizse null döner.
// Yollar yalnızca kullanıcının kendi klasöründe ve UUID.jpg biçiminde olabilir.
export function parsePhotos(raw: FormDataEntryValue | null, userId: string): UploadedPhoto[] | null {
  const text = String(raw ?? "").trim();
  if (!text) return [];

  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return null;
  }
  if (!Array.isArray(data) || data.length > MAX_PHOTOS) return null;

  const re = new RegExp(`^${userId}/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\\.jpg$`);
  const seen = new Set<string>();
  const out: UploadedPhoto[] = [];

  for (const item of data) {
    if (typeof item !== "object" || item === null) return null;
    const { path, size } = item as { path?: unknown; size?: unknown };
    if (typeof path !== "string" || !re.test(path) || seen.has(path)) return null;
    if (typeof size !== "number" || !Number.isInteger(size) || size < 0 || size > MAX_PHOTO_BYTES) return null;
    seen.add(path);
    out.push({ path, size });
  }
  return out;
}
