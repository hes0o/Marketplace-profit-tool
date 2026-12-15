import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { updatePassword } from "@/app/auth/actions";
import { AuthField, AuthNotice, AuthPage, AuthSubmit, queryValue, type AuthSearchParams } from "@/app/auth/auth-ui";
import { createClient } from "@/lib/supabase/server";

type PageProps = {
  searchParams: AuthSearchParams;
};

export default function ResetPasswordPage({ searchParams }: PageProps) {
  return (
    <Suspense fallback={
      <AuthPage title="Yeni şifre belirle">
        <p role="status" className="text-sm text-slate-600">Şifre sıfırlama ekranı yükleniyor…</p>
      </AuthPage>
    }>
      <ResetPasswordContent searchParams={searchParams} />
    </Suspense>
  );
}

async function ResetPasswordContent({ searchParams }: PageProps) {
  const params = await searchParams;
  const error = queryValue(params, "error");

  if (!error && process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    const supabase = await createClient();
    const { data, error: userError } = await supabase.auth.getUser();
    if (userError || !data.user) redirect("/forgot-password?error=reset_link_invalid");
  }

  return (
    <AuthPage title="Yeni şifre belirle">
      <AuthNotice error={error} success={queryValue(params, "success")} />
      <form action={updatePassword} className="space-y-5">
        <AuthField name="password" label="Yeni şifre" type="password" autoComplete="new-password" minLength={8} />
        <AuthField name="repeatPassword" label="Yeni şifreyi tekrar girin" type="password" autoComplete="new-password" minLength={8} />
        <AuthSubmit>Şifreyi güncelle</AuthSubmit>
      </form>
      <p className="text-sm text-slate-600">
        <Link className="font-medium text-slate-900 underline" href="/login">Giriş sayfasına dön</Link>
      </p>
    </AuthPage>
  );
}
