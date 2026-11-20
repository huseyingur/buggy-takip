import { PHOTO_KIND_LABEL, type PhotoKind } from "@/lib/photos";

export type GridPhoto = { url: string; kind: PhotoKind };

// Supervisor/admin için küçük resim şeridi. Tıklayınca büyük hâli yeni sekmede açılır.
export function PhotoGrid({ photos }: { photos: GridPhoto[] }) {
  if (photos.length === 0) return null;
  return (
    <ul className="flex flex-wrap gap-2 pt-2">
      {photos.map((p, i) => (
        <li key={`${p.url}-${i}`} className="w-16">
          <a href={p.url} target="_blank" rel="noopener noreferrer">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={p.url}
              alt={`${PHOTO_KIND_LABEL[p.kind]} fotoğrafı`}
              loading="lazy"
              className="h-16 w-16 rounded-lg border border-slate-200 object-cover"
            />
          </a>
          <p className="mt-0.5 text-center text-[10px] text-slate-500">{PHOTO_KIND_LABEL[p.kind]}</p>
        </li>
      ))}
    </ul>
  );
}
