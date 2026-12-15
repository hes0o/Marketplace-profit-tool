import Link from "next/link";
import { logIn } from "@/app/auth/actions";
import { AuthField, AuthPage, AuthQueryNotice, AuthSubmit, type AuthSearchParams } from "@/app/auth/auth-ui";

type PageProps = {
  searchParams: AuthSearchParams;
};

export default function LoginPage({ searchParams }: PageProps) {
  return (
    <AuthPage title="Giriş yap">
      <AuthQueryNotice searchParams={searchParams} />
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
