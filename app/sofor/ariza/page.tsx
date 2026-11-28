import { BackLink } from "@/components/back-link";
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
      <main id="icerik" className="mx-auto w-full max-w-md flex-1 space-y-4 px-4 py-6">
        <BackLink href={profile.role === "driver" ? "/sofor" : "/panel"}>Geri</BackLink>
        <h1 className="page-title">Arıza / kaza bildir</h1>
        <IncidentForm buggies={buggies ?? []} defaultBuggyId={defaultBuggyId} userId={profile.id} />
      </main>
    </>
  );
}
