import Link from "next/link";
import { headers } from "next/headers";
import QRCode from "qrcode";
import { Header } from "@/components/header";
import { requireRole } from "@/lib/auth";
import { BUGGY_TYPE_LABEL } from "@/lib/checklist";
import { createClient } from "@/lib/supabase/server";
import { PrintButton } from "./print-button";

export default async function QrSayfasi() {
  const profile = await requireRole(["admin"]);

  // QR'lar bu sayfanın açıldığı adresi taşır (ör. https://buggy-takip-xxxx.vercel.app).
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  const origin = `${proto}://${host}`;

  const supabase = await createClient();
  const { data: buggies } = await supabase
    .from("buggies")
    .select("id, code, type")
    .eq("is_active", true)
    .order("code");

  const labels = await Promise.all(
    (buggies ?? []).map(async (b) => ({
      ...b,
      svg: await QRCode.toString(`${origin}/b/${encodeURIComponent(b.code)}`, {
        type: "svg",
        margin: 1,
        errorCorrectionLevel: "M",
      }),
    })),
  );

  return (
    <>
      <div className="print:hidden">
        <Header profile={profile} />
      </div>
      <main className="mx-auto w-full max-w-5xl flex-1 space-y-5 px-4 py-6 print:max-w-none print:p-0">
        <div className="space-y-3 print:hidden">
          <Link href="/panel/buggyler" className="text-sm font-medium text-sky-700">
            ← Buggyler
          </Link>
          <h1 className="text-xl font-bold">Buggy QR etiketleri</h1>
          <p className="text-sm text-slate-600">
            QR kodlar şu adrese bağlanır: <span className="font-mono">{origin}</span>. Adres sonradan
            değişirse (ör. kendi alan adınız) etiketleri yeniden basmanız gerekir.
          </p>
          <PrintButton />
        </div>

        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 print:grid-cols-3 print:gap-3">
          {labels.map((b) => (
            <li
              key={b.id}
              className="break-inside-avoid rounded-xl border border-slate-300 bg-white p-3 text-center"
            >
              <div className="mx-auto w-full max-w-[200px] [&>svg]:h-auto [&>svg]:w-full" dangerouslySetInnerHTML={{ __html: b.svg }} />
              <p className="mt-1 text-2xl font-bold">{b.code}</p>
              <p className="text-xs text-slate-500">{BUGGY_TYPE_LABEL[b.type]}</p>
            </li>
          ))}
        </ul>

        {labels.length === 0 && <p className="text-sm text-slate-600">Aktif buggy yok.</p>}
      </main>
    </>
  );
}
