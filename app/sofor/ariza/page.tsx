import Link from "next/link";
import { Header } from "@/components/header";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { IncidentForm } from "../forms";

export const metadata = { title: "Arıza / kaza bildir" };

export default async function ArizaPage(props: PageProps<"/sofor/ariza">) {
  const profile = await requireRole(["driver", "supervisor", "admin"]);
  const { buggy } = await props.searchParams;
  const defaultBuggyId = typeof buggy === "string" ? buggy : undefined;

  const supabase = await createClient();
  const { data: buggies } = await supabase
    .from("buggies")
    .select("id, code")
    .eq("is_active", true)
    .order("code");

  return (
    <>
      <Header profile={profile} />
      <main className="mx-auto w-full max-w-md flex-1 space-y-4 px-4 py-6">
        <Link href={profile.role === "driver" ? "/sofor" : "/panel"} className="-ml-2 inline-flex min-h-11 items-center px-2 text-sm font-medium text-sky-700">
          ← Geri
        </Link>
        <h1 className="text-xl font-bold">Arıza / kaza bildir</h1>
        <IncidentForm buggies={buggies ?? []} defaultBuggyId={defaultBuggyId} userId={profile.id} />
      </main>
    </>
  );
}
