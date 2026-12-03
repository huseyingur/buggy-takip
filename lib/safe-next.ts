// Giriş sonrası dönülecek adres: yalnızca site içi yollara izin verilir.
const BASE = "https://app.invalid";

export function safeNext(raw: string): string {
  // Tarayıcılar sekme/satır sonu karakterlerini adresten siler; bu yüzden baştan reddedilir.
  if (!raw.startsWith("/") || /[\u0000-\u001f\u007f\\]/.test(raw)) return "/";
  const url = new URL(raw, BASE);
  const path = url.pathname + url.search + url.hash;
  return url.origin === BASE && !path.startsWith("//") ? path : "/";
}
