import { Header } from "@/components/header";
import { requireRole } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { setActive } from "./actions";
import { CreateUserForm, ResetSecretForm } from "./forms";

const roleLabel: Record<string, string> = {
  admin: "Admin",
  supervisor: "Supervisor",
  driver: "Şoför",
  reception: "Resepsiyon",
};

export const metadata = { title: "Kullanıcılar" };

export default async function KullanicilarPage() {
  const me = await requireRole(["admin"]);
  const supabase = await createClient();

  const { data: users } = await supabase
    .from("profiles")
    .select("id, username, full_name, role, is_active")
    .order("role")
    .order("full_name");

  return (
    <>
      <Header profile={me} />
      <main className="mx-auto w-full max-w-5xl flex-1 space-y-6 px-4 py-6">
        <h1 className="text-xl font-bold">Kullanıcılar</h1>

        <CreateUserForm />

        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <ul className="divide-y divide-slate-100">
            {(users ?? []).map((u) => (
              <li
                key={u.id}
                className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className={`font-medium ${u.is_active ? "" : "text-slate-400 line-through"}`}>
                    {u.full_name}
                  </p>
                  <p className="text-sm text-slate-500">
                    {u.username} · {roleLabel[u.role]}
                    {!u.is_active && " · pasif"}
                  </p>
                </div>

                {u.role !== "admin" && (
                  <div className="flex flex-wrap items-start gap-3">
                    <ResetSecretForm userId={u.id} role={u.role} />
                    <form action={setActive}>
                      <input type="hidden" name="user_id" value={u.id} />
                      <input type="hidden" name="active" value={String(!u.is_active)} />
                      <button
                        type="submit"
                        className="rounded-lg border border-slate-300 min-h-10 px-3 py-1.5 text-sm font-medium hover:bg-slate-100"
                      >
                        {u.is_active ? "Pasif yap" : "Aktif yap"}
                      </button>
                    </form>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </section>
      </main>
    </>
  );
}
