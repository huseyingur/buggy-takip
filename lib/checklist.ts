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
