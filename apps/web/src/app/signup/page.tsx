import Link from "next/link";
import { signUp } from "@/app/auth/actions";
import { AuthField, AuthNotice, AuthPage, AuthSubmit, queryValue } from "@/app/auth/auth-ui";

type PageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function SignUpPage({ searchParams }: PageProps) {
  const params = await searchParams;

  return (
    <AuthPage title="Hesap oluştur">
      <AuthNotice error={queryValue(params, "error")} success={queryValue(params, "success")} />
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
