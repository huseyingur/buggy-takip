// Menü simgeleri (20x20, çizgi stili). Anahtar: menü öğesinin yolu.
const PATHS: Record<string, string> = {
  "/panel": "M3 3h6v6H3zM11 3h6v4h-6zM11 9h6v8h-6zM3 11h6v6H3z",
  "/panel/ariza": "M10 3 2.5 16h15L10 3zM10 8v3.5M10 14v.01",
  "/sofor/ariza": "M10 3.5v13M3.5 10h13",
  "/panel/cagrilar": "M5 8a5 5 0 0 1 10 0c0 4 1.5 5 1.5 5h-13S5 12 5 8zM8.5 16a1.5 1.5 0 0 0 3 0",
  "/panel/gecmis": "M10 5.5V10l3 2M3.5 10a6.5 6.5 0 1 0 2-4.7M3.5 3.5v3h3",
  "/panel/buggyler": "M3 11l1.5-4.5A1.5 1.5 0 0 1 5.9 5.5h8.2a1.5 1.5 0 0 1 1.4 1L17 11v4h-2v-1.5H5V15H3v-4zM5 11h10",
  "/panel/depolama": "M3.5 5c0-1 2.9-2 6.5-2s6.5 1 6.5 2-2.9 2-6.5 2-6.5-1-6.5-2zM3.5 5v10c0 1 2.9 2 6.5 2s6.5-1 6.5-2V5M3.5 10c0 1 2.9 2 6.5 2s6.5-1 6.5-2",
  "/panel/cagri-ayarlari": "M4 6h7M15 6h1M4 14h1M9 14h7M11 4v4M7 12v4",
  "/panel/kullanicilar": "M7.5 9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM2.5 16c0-2.5 2.2-4 5-4s5 1.5 5 4M13 4.2a2.5 2.5 0 0 1 0 4.6M14 12.2c1.8.5 3.5 1.7 3.5 3.8",
  "/cagri": "M5 8a5 5 0 0 1 10 0c0 4 1.5 5 1.5 5h-13S5 12 5 8zM8.5 16a1.5 1.5 0 0 0 3 0",
};

export function NavIcon({ href, className = "h-[18px] w-[18px]" }: { href: string; className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d={PATHS[href] ?? PATHS["/panel"]} />
    </svg>
  );
}
