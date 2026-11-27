import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/lib/auth";

// Giriş sonrası rolüne göre doğru ekrana yönlendirir.
export default async function Home() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/giris");

  if (profile.role === "driver") redirect("/sofor");
  if (profile.role === "reception") redirect("/cagri");
  redirect("/panel");
}
