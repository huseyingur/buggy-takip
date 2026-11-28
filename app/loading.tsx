// Sayfa verisi gelirken gösterilen iskelet (tüm ekranlar için ortak).
export default function Loading() {
  return (
    <main aria-busy="true" aria-label="Yükleniyor" className="mx-auto w-full max-w-md flex-1 space-y-3 px-4 py-6">
      <div className="skeleton h-7 w-40" />
      <div className="skeleton h-24 w-full" />
      <div className="skeleton h-24 w-full" />
      <div className="skeleton h-24 w-full" />
    </main>
  );
}
