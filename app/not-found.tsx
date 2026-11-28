import Link from "next/link";

export const metadata = { title: "Sayfa bulunamadı" };

// Yanlış adres veya eski QR etiketi: kullanıcı ne yapacağını bilsin.
export default function NotFound() {
  return (
    <main id="icerik" className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-4 px-5 py-10 text-center">
      <p className="text-5xl font-bold tracking-tight text-sky-700">404</p>
      <h1 className="page-title">Sayfa bulunamadı</h1>
      <p className="text-sm text-slate-600">Aradığınız sayfa yok veya kaldırılmış. QR etiketi okutuyorsanız buggy listesinden seçebilirsiniz.</p>
      <Link href="/" className="btn btn-primary btn-lg">
        Ana sayfaya dön
      </Link>
    </main>
  );
}
