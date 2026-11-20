import Link from "next/link";
import { Header } from "@/components/header";
import { requireRole } from "@/lib/auth";
import { Scanner } from "./scanner";

export default async function TaraPage() {
  const profile = await requireRole(["driver", "supervisor", "admin"]);

  return (
    <>
      <Header profile={profile} />
      <main className="mx-auto w-full max-w-md flex-1 space-y-4 px-4 py-6">
        <Link href="/sofor" className="text-sm font-medium text-sky-700">
          ← Buggy listesi
        </Link>
        <h1 className="text-xl font-bold">QR okut</h1>
        <Scanner />
      </main>
    </>
  );
}
