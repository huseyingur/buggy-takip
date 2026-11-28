import { BUGGY_STATUS_LABEL } from "@/lib/checklist";

const STYLE: Record<string, { pill: string; dot: string }> = {
  musait: { pill: "bg-emerald-50 text-emerald-800", dot: "bg-emerald-500" },
  kullanimda: { pill: "bg-sky-50 text-sky-800", dot: "bg-sky-500" },
  sarjda: { pill: "bg-amber-50 text-amber-800", dot: "bg-amber-500" },
  arizali: { pill: "bg-red-50 text-red-800", dot: "bg-red-500" },
};

// Buggy durumu rozeti: renkli nokta + metin (renk körü kullanıcı için metin her zaman var).
export function StatusBadge({ status }: { status: string }) {
  const s = STYLE[status] ?? { pill: "bg-slate-100 text-slate-700", dot: "bg-slate-400" };
  return (
    <span className={`badge ${s.pill}`}>
      <span aria-hidden className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
      {BUGGY_STATUS_LABEL[status] ?? status}
    </span>
  );
}
