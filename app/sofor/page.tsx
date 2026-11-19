import { Header } from "@/components/header";
import { requireRole } from "@/lib/auth";

export default async function SoforPage() {
  const profile = await requireRole(["driver", "supervisor", "admin"]);

  return (
    <>
      <Header profile={profile} />
      <main className="mx-auto w-full max-w-md flex-1 px-4 py-6">
        <h1 className="text-xl font-bold">Merhaba, {profile.full_name}</h1>
        <p className="mt-2 text-sm text-slate-600">
          Buggy alma, bırakma ve arıza/kaza bildirme ekranları bir sonraki
          adımda burada olacak.
        </p>
      </main>
    </>
  );
}
