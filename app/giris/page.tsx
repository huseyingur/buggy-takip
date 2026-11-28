import Image from "next/image";
import { LoginForm } from "./login-form";

export const metadata = { title: "Giriş" };

export default async function GirisPage(props: PageProps<"/giris">) {
  const { next } = await props.searchParams;

  return (
    <main id="icerik" className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center px-5 py-10">
      <Image
        src="/logo-full.png"
        alt="Grand Sapphire Resort & Casino"
        width={1000}
        height={440}
        priority
        className="mx-auto mb-8 h-auto w-52 mix-blend-multiply"
      />
      <div className="card space-y-5 p-6 shadow-[0_8px_30px_rgba(15,27,45,0.08)]">
        <div>
          <h1 className="page-title text-2xl text-sky-900">Buggy Takip</h1>
          <p className="mt-1 text-sm text-slate-600">Devam etmek için giriş yapın.</p>
        </div>
        <LoginForm next={typeof next === "string" ? next : undefined} />
      </div>
    </main>
  );
}
