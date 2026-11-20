import Link from "next/link";
import { redirect } from "next/navigation";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

// QR kodun açtığı adres: /b/B-01  ->  o buggy'nin "al" ekranı.
// Giriş yapılmamışsa proxy önce giriş ekranına yollar, giriş sonrası buraya döner.
export default async function QrYonlendirme(props: PageProps<"/b/[code]">) {
  await requireRole(["driver", "supervisor", "admin"]);
  const { code: raw } = await props.params;

  let code = raw;
  try {
    code = decodeURIComponent(raw);
  } catch {
    // olduğu gibi kullan
  }

  const supabase = await createClient();
  const { data } = await supabase
    .from("buggies")
    .select("id")
    .eq("code", code.trim().toUpperCase())
    .eq("is_active", true)
    .maybeSingle();

  if (data) redirect(`/sofor/al/${data.id}`);

  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-4 px-5 py-10 text-center">
      <h1 className="text-xl font-bold">Buggy bulunamadı</h1>
      <p className="text-sm text-slate-600">
        Bu QR koduna ait aktif bir buggy yok. Listeden seçmeyi deneyin veya supervisor&apos;a haber verin.
      </p>
      <Link href="/sofor" className="rounded-lg bg-sky-700 px-4 py-3 font-semibold text-white">
        Buggy listesine dön
      </Link>
    </main>
  );
}
