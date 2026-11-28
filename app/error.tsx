"use client";

// Beklenmeyen hata olursa kullanıcı boş ekranda kalmasın.
export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main id="icerik" className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-4 px-5 py-10 text-center">
      <h1 className="page-title">Bir sorun oluştu</h1>
      <p className="text-sm text-slate-600">Sayfa yüklenemedi. İnternet bağlantınızı kontrol edip tekrar deneyin.</p>
      <button type="button" onClick={reset} className="btn btn-primary btn-lg">
        Tekrar dene
      </button>
    </main>
  );
}
