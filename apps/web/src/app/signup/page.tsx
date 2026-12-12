import Link from "next/link";
import { signUp } from "@/app/auth/actions";
import { AuthField, AuthPage, AuthQueryNotice, AuthSubmit, type AuthSearchParams } from "@/app/auth/auth-ui";

type PageProps = {
  searchParams: AuthSearchParams;
};

export default function SignUpPage({ searchParams }: PageProps) {
  return (
    <AuthPage title="Hesap oluştur">
      <AuthQueryNotice searchParams={searchParams} />
      <form action={signUp} className="space-y-5">
        <AuthField name="email" label="E-posta" type="email" autoComplete="email" />
        <AuthField name="password" label="Şifre" type="password" autoComplete="new-password" minLength={8} />
        <AuthField name="repeatPassword" label="Şifreyi tekrar girin" type="password" autoComplete="new-password" minLength={8} />
        <AuthSubmit>Kayıt ol</AuthSubmit>
      </form>
      <p className="text-sm text-slate-600">
        Zaten hesabınız var mı? <Link className="font-medium text-slate-900 underline" href="/login">Giriş yapın</Link>
      </p>
    </AuthPage>
  );
}
