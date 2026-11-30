// Düğme formlarının ortak sonucu: hata yoksa undefined.
export type ActionResult = { error: string } | undefined;

type DbError = { message: string; code?: string };

export const INVALID_INPUT = "Geçersiz bilgi. Sayfayı yenileyip tekrar deneyin.";
export const SAVE_FAILED = "İşlem kaydedilemedi. Sayfayı yenileyip tekrar deneyin.";

// Sunucu günlüğüne yalnızca kod ve mesaj yazılır (satır içeriği yazılmaz).
export function logWriteError(action: string, error: DbError): void {
  console.error(`[${action}] ${error.code ?? "-"} ${error.message}`);
}

export function saveFailed(action: string, error: DbError): { error: string } {
  logWriteError(action, error);
  return { error: SAVE_FAILED };
}

// `.select()` ile biten güncelleme/silme için: RLS reddi hata vermez, 0 satır döner.
export function checkWrite(
  action: string,
  result: { data: unknown[] | null; error: DbError | null },
): ActionResult {
  if (result.error) return saveFailed(action, result.error);
  if (!result.data?.length) return saveFailed(action, { message: "no rows changed" });
  return undefined;
}
