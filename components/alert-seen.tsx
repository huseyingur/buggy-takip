"use client";

import { useEffect } from "react";
import { markAlertsSeen } from "@/app/panel/actions";

// Uyarılar ekranda 10 saniye görünür kaldıktan sonra "görüldü" sayılır;
// bir sonraki yenilemede (en geç 60 sn) bu kullanıcı için listeden kalkar.
export function AlertSeen({ ids }: { ids: string[] }) {
  const key = ids.join(",");

  useEffect(() => {
    if (!key) return;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const start = () => {
      if (timer || document.visibilityState !== "visible") return;
      timer = setTimeout(() => {
        void markAlertsSeen(key.split(","));
      }, 10_000);
    };
    const onVisibility = () => {
      if (document.visibilityState === "visible") start();
      else if (timer) {
        clearTimeout(timer);
        timer = undefined;
      }
    };

    start();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      if (timer) clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [key]);

  return null;
}
