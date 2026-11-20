import { createBrowserClient } from "@supabase/ssr";

// Tarayıcıda (ör. fotoğraf yükleme) kullanıcının kendi oturumuyla çalışan istemci.
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  );
}
