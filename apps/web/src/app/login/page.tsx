import Link from "next/link";
import { logIn } from "@/app/auth/actions";
import { AuthField, AuthNotice, AuthPage, AuthSubmit, queryValue } from "@/app/auth/auth-ui";

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function LoginPage({ searchParams }: PageProps) {
  const params = await searchParams;

  return (
    <AuthPage title="Giriş yap">
      <AuthNotice error={queryValue(params, "error")} success={queryValue(params, "success")} />
      <form action={logIn} className="space-y-5">
        <AuthField name="email" label="E-posta" type="email" autoComplete="email" />
        <AuthField name="password" label="Şifre" type="password" autoComplete="current-password" />
        <AuthSubmit>Giriş yap</AuthSubmit>
      </form>
      <div className="flex flex-wrap justify-between gap-3 text-sm">
        <Link className="font-medium text-slate-900 underline" href="/forgot-password">Şifremi unuttum</Link>
        <Link className="font-medium text-slate-900 underline" href="/signup">Hesap oluştur</Link>
      </div>
    </AuthPage>
  );
}
