import { BUGGY_STATUS_LABEL } from "@/lib/checklist";

const STYLE: Record<string, { pill: string; dot: string }> = {
  musait: { pill: "bg-emerald-700 text-white", dot: "bg-white" },
  kullanimda: { pill: "bg-blue-700 text-white", dot: "bg-white" },
  sarjda: { pill: "bg-accent text-accent-ink", dot: "bg-accent-ink" },
  arizali: { pill: "bg-red-700 text-white", dot: "bg-white" },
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
