"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type LoginState = { error?: string } | undefined;

// Giriş sonrası dönülecek adres: yalnızca site içi yollara izin verilir.
function safeNext(raw: string): string {
  if (!raw.startsWith("/") || raw.startsWith("//") || raw.includes("\\")) return "/";
  return raw;
}

// Şoförler "kullanıcı adı + PIN" ile girer. Arka planda kullanıcı adı
// "kullanici@buggy.local" biçiminde sahte e-postaya çevrilir.
// İlk admin gerçek e-postasıyla girer (içinde @ varsa olduğu gibi kullanılır).
export async function login(
  _prev: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const id = String(formData.get("kullanici") ?? "").trim().toLowerCase();
  const secret = String(formData.get("sifre") ?? "");
  const next = safeNext(String(formData.get("next") ?? ""));

  if (!id || !secret) {
    return { error: "Kullanıcı adı ve PIN/şifre gerekli." };
  }

  const email = id.includes("@") ? id : `${id}@buggy.local`;

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email,
    password: secret,
  });

  if (error) {
    return { error: "Kullanıcı adı veya PIN/şifre hatalı." };
  }

  redirect(next);
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/giris");
}
