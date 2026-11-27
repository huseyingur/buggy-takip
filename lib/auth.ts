import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type Role = "admin" | "supervisor" | "driver" | "reception";

export type Profile = {
  id: string;
  username: string;
  full_name: string;
  role: Role;
};

// Giriş yapmış ve aktif kullanıcının profilini döndürür, yoksa null.
export async function getCurrentProfile(): Promise<Profile | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data } = await supabase
    .from("profiles")
    .select("id, username, full_name, role, is_active")
    .eq("id", user.id)
    .single();

  if (!data || !data.is_active) return null;
  return {
    id: data.id,
    username: data.username,
    full_name: data.full_name,
    role: data.role as Role,
  };
}

// Sayfa başında çağrılır: uygun rolde değilse yönlendirir.
export async function requireRole(allowed: Role[]): Promise<Profile> {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/giris");
  if (!allowed.includes(profile.role)) redirect("/");
  return profile;
}
