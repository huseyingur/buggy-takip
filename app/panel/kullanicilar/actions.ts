"use server";

import { revalidatePath } from "next/cache";
import { checkWrite, INVALID_INPUT, logWriteError, type ActionResult } from "@/lib/action-result";
import { requireRole } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";

export type ActionState = { ok?: string; error?: string } | undefined;

const USERNAME_RE = /^[a-z0-9._-]{3,30}$/;

function validateSecret(role: string, secret: string): string | null {
  if (role === "driver") {
    return /^\d{6}$/.test(secret) ? null : "Şoför PIN'i tam 6 haneli rakam olmalı.";
  }
  return secret.length >= 8 ? null : "Şifre en az 8 karakter olmalı.";
}

// Yeni şoför, supervisor veya resepsiyon kullanıcısı oluşturur (yalnızca admin).
export async function createUser(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireRole(["admin"]);

  const username = String(formData.get("username") ?? "").trim().toLowerCase();
  const fullName = String(formData.get("full_name") ?? "").trim();
  const role = String(formData.get("role") ?? "");
  const secret = String(formData.get("secret") ?? "");

  if (!USERNAME_RE.test(username)) {
    return {
      error:
        "Kullanıcı adı 3-30 karakter olmalı; yalnızca küçük harf (a-z), rakam, nokta, tire ve alt çizgi kullanılabilir.",
    };
  }
  if (!fullName) return { error: "Ad soyad gerekli." };
  if (role !== "driver" && role !== "supervisor" && role !== "reception") {
    return { error: "Geçersiz rol." };
  }
  const secretError = validateSecret(role, secret);
  if (secretError) return { error: secretError };

  const admin = createAdminClient();
  const { data: created, error } = await admin.auth.admin.createUser({
    email: `${username}@buggy.local`,
    password: secret,
    email_confirm: true,
    user_metadata: { username, full_name: fullName },
    app_metadata: { role },
  });

  if (error || !created.user) {
    const message = error?.message ?? "bilinmeyen hata";
    if (/already|registered|exists|Database error/i.test(message)) {
      return { error: "Bu kullanıcı adı zaten kullanılıyor." };
    }
    return { error: `Kullanıcı oluşturulamadı: ${message}` };
  }

  // Supabase app_metadata'yı kayıttan SONRA yazabildiği için veritabanı tetikleyicisi
  // rolü göremez ve "driver" atar. Rolü bu yüzden profil tablosuna açıkça yazıyoruz.
  const { error: roleError } = await admin
    .from("profiles")
    .update({ role })
    .eq("id", created.user.id);

  if (roleError) {
    // Yanlış rolle kullanıcı kalmasın: oluşturulan hesabı geri al.
    const { error: undoError } = await admin.auth.admin.deleteUser(created.user.id);
    if (undoError) {
      logWriteError("createUser", undoError);
      return { error: `Rol atanamadı ve hesap geri alınamadı. ${username} kullanıcısını Supabase'den silin.` };
    }
    return { error: `Rol atanamadı, kullanıcı oluşturulmadı: ${roleError.message}` };
  }

  revalidatePath("/panel/kullanicilar");
  return { ok: `${fullName} oluşturuldu. Kullanıcı adı: ${username}` };
}

// Hedef kullanıcı admin olmamalı (adminler bu ekrandan değiştirilemez).
async function getEditableTarget(userId: string) {
  const admin = createAdminClient();
  const { data } = await admin
    .from("profiles")
    .select("id, role")
    .eq("id", userId)
    .single();
  if (!data || data.role === "admin") return null;
  return { admin, role: data.role as string };
}

// PIN / şifre sıfırlar (yalnızca admin).
export async function resetSecret(
  userId: string,
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireRole(["admin"]);

  const secret = String(formData.get("secret") ?? "");
  const target = await getEditableTarget(userId);
  if (!target) return { error: "Kullanıcı bulunamadı veya düzenlenemez." };

  const secretError = validateSecret(target.role, secret);
  if (secretError) return { error: secretError };

  const { error } = await target.admin.auth.admin.updateUserById(userId, {
    password: secret,
  });
  if (error) return { error: `Güncellenemedi: ${error.message}` };

  return { ok: "PIN/şifre güncellendi." };
}

// Kullanıcıyı pasif yapar / yeniden aktif eder (yalnızca admin).
export async function setActive(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const me = await requireRole(["admin"]);

  const userId = String(formData.get("user_id") ?? "");
  const active = String(formData.get("active") ?? "") === "true";
  if (!userId || userId === me.id) return { error: INVALID_INPUT };

  const target = await getEditableTarget(userId);
  if (!target) return { error: "Kullanıcı bulunamadı veya düzenlenemez." };

  // Pasif kullanıcı giriş yapamasın diye Auth tarafında da engellenir.
  const { error: banError } = await target.admin.auth.admin.updateUserById(userId, {
    ban_duration: active ? "none" : "876000h",
  });
  if (banError) logWriteError("setActive", banError);
  const failed = checkWrite(
    "setActive",
    await target.admin.from("profiles").update({ is_active: active }).eq("id", userId).select("id"),
  );

  revalidatePath("/panel/kullanicilar");
  if (banError || failed) {
    return { error: "İşlem tam olarak yapılamadı. Düğmeye tekrar basın; sürerse yöneticiye bildirin." };
  }
}
