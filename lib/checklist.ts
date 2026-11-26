// Buggy alırken şoförün işaretleyeceği kontrol listesi.
// Madde eklemek/çıkarmak/değiştirmek için yalnızca bu listeyi düzenleyin.
// "key" değerini sonradan değiştirmeyin (eski kayıtlarda bu adla saklanır).
export const CHECKLIST = [
  { key: "lastikler", label: "Lastikler sağlam, hasarsız" },
  { key: "fren", label: "Fren çalışıyor" },
  { key: "isiklar", label: "Farlar, stoplar ve sinyaller çalışıyor" },
  { key: "direksiyon", label: "Direksiyon ve korna normal" },
  { key: "emniyet", label: "Koltuklar ve emniyet kemerleri sağlam" },
  { key: "govde", label: "Gövdede yeni çarpma/hasar yok" },
  { key: "temizlik", label: "İç ve dış temizlik uygun" },
] as const;

export const BUGGY_TYPE_LABEL: Record<string, string> = {
  bagaj: "Bagaj buggy",
  acik: "Açık buggy",
  kapali: "Kapalı buggy",
};

export const BUGGY_STATUS_LABEL: Record<string, string> = {
  musait: "Müsait",
  kullanimda: "Kullanımda",
  sarjda: "Şarjda",
  arizali: "Arızalı",
};

// Buggy tipi renkleri (kart sol kenarı ve etiket); durum renkleriyle karışmasın diye ayrı tonlar.
export const BUGGY_TYPE_STYLE: Record<string, { border: string; badge: string }> = {
  acik: { border: "border-l-teal-500", badge: "bg-teal-100 text-teal-900" },
  kapali: { border: "border-l-violet-500", badge: "bg-violet-100 text-violet-900" },
  bagaj: { border: "border-l-stone-400", badge: "bg-stone-200 text-stone-800" },
};
