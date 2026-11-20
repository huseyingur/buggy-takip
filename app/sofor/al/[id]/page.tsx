import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { Header } from "@/components/header";
import { requireRole } from "@/lib/auth";
import { BUGGY_TYPE_LABEL } from "@/lib/checklist";
import { createClient } from "@/lib/supabase/server";
import { StartTripForm } from "../../forms";

export default async function BuggyAlPage(props: PageProps<"/sofor/al/[id]">) {
  const profile = await requireRole(["driver", "supervisor", "admin"]);
  const { id } = await props.params;
  const supabase = await createClient();

  // Zaten açık kullanımı varsa ana ekrana dön.
  const { data: openTrip } = await supabase
    .from("trips")
    .select("id")
    .eq("driver_id", profile.id)
    .is("ended_at", null)
    .maybeSingle();
  if (openTrip) redirect("/sofor");

  const { data: buggy } = await supabase
    .from("buggies")
    .select("id, code, type, status")
    .eq("id", id)
    .eq("is_active", true)
    .maybeSingle();
  if (!buggy) notFound();
  if (buggy.status === "arizali") redirect("/sofor");

  return (
    <>
      <Header profile={profile} />
      <main className="mx-auto w-full max-w-md flex-1 space-y-4 px-4 py-6">
        <Link href="/sofor" className="text-sm font-medium text-sky-700">
          ← Buggy listesi
        </Link>
        <div>
          <h1 className="text-2xl font-bold">{buggy.code}</h1>
          <p className="text-sm text-slate-500">{BUGGY_TYPE_LABEL[buggy.type]}</p>
        </div>
        {buggy.status === "kullanimda" && (
          <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
            Bu buggy başka bir şoförde görünüyor. Alırsanız önceki kullanım otomatik kapanır ve
            supervisor&apos;a uyarı gider.
          </p>
        )}
        <StartTripForm buggyId={buggy.id} userId={profile.id} />
      </main>
    </>
  );
}
