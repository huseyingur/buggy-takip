"use client";

import { useCallback, useEffect, useRef, useState } from "react";

// Yeni çağrı geldiğinde sesli uyarı verir. Tarayıcılar sesi ancak kullanıcı bir kez
// dokununca açtığı için "Sesi aç" düğmesi vardır; uygulama açık ve ekran uyanıkken çalışır.
export function RideAlert({ ids }: { ids: string[] }) {
  const [on, setOn] = useState(false);
  const ctx = useRef<AudioContext | null>(null);
  const seen = useRef<Set<string> | null>(null);
  const key = ids.join(",");

  const beep = useCallback(() => {
    const c = ctx.current;
    if (!c || c.state !== "running") return;
    [0, 0.25, 0.5].forEach((delay) => {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.frequency.value = 880;
      gain.gain.setValueAtTime(0.25, c.currentTime + delay);
      gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + delay + 0.2);
      osc.connect(gain).connect(c.destination);
      osc.start(c.currentTime + delay);
      osc.stop(c.currentTime + delay + 0.2);
    });
    try {
      navigator.vibrate?.([300, 150, 300]);
    } catch {
      /* titreşim desteklenmiyor */
    }
  }, []);

  useEffect(() => {
    const current = key ? key.split(",") : [];
    if (seen.current && current.some((id) => !seen.current!.has(id))) {
      beep();
    }
    seen.current = new Set(current);
  }, [key, beep]);

  async function enable() {
    try {
      const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      ctx.current = ctx.current ?? new AC();
      await ctx.current.resume();
      setOn(true);
      beep();
    } catch {
      setOn(false);
    }
  }

  return (
    <button
      type="button"
      onClick={enable}
      aria-pressed={on}
      className={`min-h-11 w-full rounded-lg border px-3 text-sm font-medium ${
        on ? "border-emerald-300 bg-emerald-50 text-emerald-800" : "border-amber-300 bg-amber-50 text-amber-900"
      }`}
    >
      {on ? "Sesli uyarı açık (yeni çağrıda ses çalar)" : "Sesli uyarıyı aç (bir kez dokunun)"}
    </button>
  );
}
