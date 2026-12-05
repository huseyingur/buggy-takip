// Uyarı türleri (veritabanındaki alert_type enum'u ile aynı) ve yardımcılar.
export const ALERT_TYPES = [
  "yeni_ariza_kaza",
  "otomatik_kapanma",
  "uzun_kullanim",
  "uzun_sarj",
  "cagri_bekliyor",
] as const;

export type AlertType = (typeof ALERT_TYPES)[number];

export const ALERT_TYPE_LABEL: Record<AlertType, string> = {
  yeni_ariza_kaza: "Yeni arıza / kaza",
  otomatik_kapanma: "Otomatik kapanan kullanım",
  uzun_kullanim: "Uzun süredir açık kullanım",
  uzun_sarj: "Uzun süredir şarjda",
  cagri_bekliyor: "Bekleyen çağrı",
};

// Formdan gelen değeri doğrular; bilinmeyen türde null döner.
export function parseAlertType(value: unknown): AlertType | null {
  return typeof value === "string" && (ALERT_TYPES as readonly string[]).includes(value)
    ? (value as AlertType)
    : null;
}

export type AlertGroup<T> = { type: string; label: string; items: T[] };

// Uyarıları türe göre gruplar. Bilinen türler sabit sırada, bilinmeyenler sonda; boş grup yok.
// Her grubun içinde giriş sırası korunur.
export function groupAlertsByType<T extends { type: string }>(alerts: T[]): AlertGroup<T>[] {
  const known = ALERT_TYPES.map((type) => ({
    type: type as string,
    label: ALERT_TYPE_LABEL[type],
    items: alerts.filter((a) => a.type === type),
  }));
  const unknownTypes = [...new Set(alerts.map((a) => a.type))].filter(
    (t) => !(ALERT_TYPES as readonly string[]).includes(t),
  );
  const unknown = unknownTypes.map((type) => ({
    type,
    label: type,
    items: alerts.filter((a) => a.type === type),
  }));
  return [...known, ...unknown].filter((g) => g.items.length > 0);
}
