"use client";

import { useEffect, useRef, useState } from "react";
import { resizeToJpeg } from "@/lib/image";
import { MAX_PHOTOS, PHOTO_BUCKET } from "@/lib/photos";
import { createClient } from "@/lib/supabase/client";

type Item = {
  id: string;
  preview: string;
  status: "uploading" | "done" | "error";
  path?: string;
  size?: number;
  error?: string;
};

// Fotoğraf çeker/seçer, küçültür, hemen yükler. Form gönderilince "photos" alanı
// yüklenmiş dosyaların listesini taşır. Yükleme sürerken onBusyChange(true) çağrılır.
export function PhotoPicker({
  userId,
  label = "Fotoğraf",
  onBusyChange,
}: {
  userId: string;
  label?: string;
  onBusyChange?: (busy: boolean) => void;
}) {
  const [items, setItems] = useState<Item[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const pending = useRef(0);
  const previews = useRef<string[]>([]);

  useEffect(() => {
    const urls = previews.current;
    return () => urls.forEach((u) => URL.revokeObjectURL(u));
  }, []);

  const patch = (id: string, change: Partial<Item>) =>
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, ...change } : it)));

  async function handleFiles(files: FileList | null) {
    if (!files) return;
    const room = MAX_PHOTOS - items.length;
    const chosen = Array.from(files).slice(0, Math.max(0, room));
    const supabase = createClient();

    for (const file of chosen) {
      const id = crypto.randomUUID();
      pending.current += 1;
      onBusyChange?.(true);

      try {
        const blob = await resizeToJpeg(file);
        const preview = URL.createObjectURL(blob);
        previews.current.push(preview);
        setItems((prev) => [...prev, { id, preview, status: "uploading" }]);

        const path = `${userId}/${crypto.randomUUID()}.jpg`;
        const { error } = await supabase.storage
          .from(PHOTO_BUCKET)
          .upload(path, blob, { contentType: "image/jpeg", upsert: false });

        if (error) patch(id, { status: "error", error: "Yüklenemedi" });
        else patch(id, { status: "done", path, size: blob.size });
      } catch {
        setItems((prev) => [
          ...prev,
          { id, preview: "", status: "error", error: "Fotoğraf işlenemedi" },
        ]);
      } finally {
        pending.current -= 1;
        if (pending.current === 0) onBusyChange?.(false);
      }
    }

    if (inputRef.current) inputRef.current.value = "";
  }

  const done = items.filter((i) => i.status === "done");
  const value = JSON.stringify(done.map((i) => ({ path: i.path, size: i.size })));

  return (
    <div className="space-y-2">
      <input type="hidden" name="photos" value={value} />
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />

      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-semibold">{label}</p>
        <p className="text-xs text-slate-500">
          {done.length}/{MAX_PHOTOS}
        </p>
      </div>

      {items.length > 0 && (
        <ul className="flex flex-wrap gap-2">
          {items.map((it) => (
            <li key={it.id} className="relative h-20 w-20 overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
              {it.preview && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={it.preview} alt="" className="h-full w-full object-cover" />
              )}
              {it.status === "uploading" && (
                <span className="absolute inset-0 flex items-center justify-center bg-black/40 text-xs font-semibold text-white">
                  Yükleniyor
                </span>
              )}
              {it.status === "error" && (
                <span className="absolute inset-0 flex items-center justify-center bg-red-600/80 p-1 text-center text-xs font-semibold text-white">
                  {it.error}
                </span>
              )}
              {it.status !== "uploading" && (
                <button
                  type="button"
                  aria-label="Fotoğrafı kaldır"
                  onClick={() => setItems((prev) => prev.filter((x) => x.id !== it.id))}
                  className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-black/60 text-sm text-white"
                >
                  ×
                </button>
              )}
            </li>
          ))}
        </ul>
      )}

      {items.length < MAX_PHOTOS && (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="w-full rounded-lg border border-dashed border-slate-400 py-3 text-base font-medium text-slate-700 hover:bg-slate-100"
        >
          Fotoğraf çek / ekle
        </button>
      )}
    </div>
  );
}
