import { BackLink } from "@/components/back-link";
import { Header } from "@/components/header";
import { requireRole } from "@/lib/auth";
import { Scanner } from "./scanner";

export default async function TaraPage() {
  const profile = await requireRole(["driver", "supervisor", "admin"]);

  return (
    <>
      <Header profile={profile} />
      <main id="icerik" className="mx-auto w-full max-w-md flex-1 space-y-4 px-4 py-6">
        <BackLink href="/sofor">Buggy listesi</BackLink>
        <h1 className="page-title">QR okut</h1>
        <Scanner />
      </main>
    </>
  );
}
