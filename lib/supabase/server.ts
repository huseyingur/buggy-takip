import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

// Sunucu tarafında (sayfalar, server action'lar) oturumlu Supabase istemcisi.
// Kullanıcının kendi yetkisiyle çalışır, Row Level Security kuralları geçerlidir.
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // Server Component içinden çağrıldığında cookie yazılamaz.
            // Oturum yenileme proxy.ts içinde yapıldığı için sorun değil.
          }
        },
      },
    },
  );
}
