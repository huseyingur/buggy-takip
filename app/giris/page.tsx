import Image from "next/image";
import { LoginForm } from "./login-form";

export const metadata = { title: "Giriş" };

export default async function GirisPage(props: PageProps<"/giris">) {
  const { next } = await props.searchParams;

  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center px-5 py-10">
      <Image
        src="/logo-full.png"
        alt="Grand Sapphire Resort & Casino"
        width={1000}
        height={440}
        priority
        className="mx-auto mb-6 h-auto w-56 mix-blend-multiply"
      />
      <h1 className="mb-1 text-2xl font-bold text-sky-800">Buggy Takip</h1>
      <p className="mb-6 text-sm text-slate-600">
        Devam etmek için giriş yapın.
      </p>
      <LoginForm next={typeof next === "string" ? next : undefined} />
    </main>
  );
}
