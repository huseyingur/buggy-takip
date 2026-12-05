// Açık kalmış (bırakılması unutulmuş olabilecek) kullanım için hatırlatma eşiği.
// Gözlem: aynı gün içinde biten kullanımlar genellikle 8 saatin altında kalıyor.
export const STALE_TRIP_HOURS = 8;

// Kullanım bu kadar saattir açıksa şoföre hatırlatma gösterilir.
export function isStaleTrip(
  startedAtIso: string,
  nowMs: number = Date.now(),
  thresholdHours: number = STALE_TRIP_HOURS,
): boolean {
  const started = new Date(startedAtIso).getTime();
  if (Number.isNaN(started)) return false;
  return (nowMs - started) / 3_600_000 >= thresholdHours;
}
