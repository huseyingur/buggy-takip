import { LoginForm } from "./login-form";

export const metadata = { title: "Giriş" };

export default async function GirisPage(props: PageProps<"/giris">) {
  const { next } = await props.searchParams;

  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center px-5 py-10">
      <h1 className="mb-1 text-2xl font-bold">Buggy Takip</h1>
      <p className="mb-6 text-sm text-slate-600">
        Devam etmek için giriş yapın.
      </p>
      <LoginForm next={typeof next === "string" ? next : undefined} />
    </main>
  );
}
