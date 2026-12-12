import Link from "next/link";
import { requestPasswordReset } from "@/app/auth/actions";
import { AuthField, AuthPage, AuthQueryNotice, AuthSubmit, type AuthSearchParams } from "@/app/auth/auth-ui";

type PageProps = {
  searchParams: AuthSearchParams;
};

export default function ForgotPasswordPage({ searchParams }: PageProps) {
  return (
    <AuthPage title="Şifremi unuttum">
      <p className="text-sm text-slate-600">Şifre sıfırlama bağlantısı almak için e-posta adresinizi girin.</p>
      <AuthQueryNotice searchParams={searchParams} />
      <form action={requestPasswordReset} className="space-y-5">
        <AuthField name="email" label="E-posta" type="email" autoComplete="email" />
        <AuthSubmit>Sıfırlama bağlantısı gönder</AuthSubmit>
      </form>
      <p className="text-sm text-slate-600">
        <Link className="font-medium text-slate-900 underline" href="/login">Giriş sayfasına dön</Link>
      </p>
    </AuthPage>
  );
}
