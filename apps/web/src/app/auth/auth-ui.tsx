import { Suspense, type ReactNode } from "react";

export type AuthSearchParams = Promise<Record<string, string | string[] | undefined>>;

const errorMessages: Record<string, string> = {
  configuration: "Supabase ayarı eksik. apps/web/.env.local dosyasını yapılandırın.",
  invalid_email: "Geçerli bir e-posta adresi girin.",
  password_mismatch: "Şifreler eşleşmiyor.",
  password_too_short: "Şifre en az 8 karakter olmalı.",
  email_registered: "Bu e-posta adresiyle zaten bir hesap var.",
  email_not_confirmed: "E-posta adresinizi doğrulayıp yeniden deneyin.",
  credentials_invalid: "E-posta veya şifre hatalı.",
  signup_failed: "Kayıt yapılamadı. Bilgilerinizi kontrol edip yeniden deneyin.",
  login_failed: "Giriş yapılamadı. Lütfen yeniden deneyin.",
  reset_request_failed: "Şifre sıfırlama e-postası gönderilemedi. Yeniden deneyin.",
  reset_link_invalid: "Sıfırlama bağlantısı geçersiz veya süresi dolmuş. Yeni bağlantı isteyin.",
  password_update_failed: "Şifre güncellenemedi. Yeniden deneyin.",
  confirmation_failed: "Doğrulama bağlantısı geçersiz veya süresi dolmuş.",
  logout_failed: "Oturum kapatılamadı. Lütfen yeniden deneyin.",
};

const successMessages: Record<string, string> = {
  signup_sent: "Hesabınızı doğrulamak için e-postanızı kontrol edin.",
  reset_sent: "Sıfırlama bağlantısı gönderildiyse e-postanızı kontrol edin.",
  password_updated: "Şifreniz güncellendi. Yeni şifrenizle giriş yapabilirsiniz.",
  logged_out: "Oturumunuz kapatıldı.",
};

export function AuthPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12 text-slate-900">
      <section aria-labelledby="auth-title" className="w-full max-w-md space-y-6 rounded-xl bg-white p-8 shadow-sm ring-1 ring-slate-200">
        <div className="space-y-2">
          <p className="text-sm font-medium text-slate-500">Marketplace Profit Tool</p>
          <h1 id="auth-title" className="text-2xl font-semibold tracking-tight">{title}</h1>
        </div>
        {children}
      </section>
    </main>
  );
}

export function AuthField({
  name,
  label,
  type,
  autoComplete,
  minLength,
}: {
  name: string;
  label: string;
  type: "email" | "password";
  autoComplete: string;
  minLength?: number;
}) {
  return (
    <label htmlFor={name} className="block space-y-2 text-sm font-medium text-slate-700">
      <span>{label}</span>
      <input
        id={name}
        name={name}
        type={type}
        autoComplete={autoComplete}
        minLength={minLength}
        maxLength={type === "email" ? 254 : undefined}
        required
        className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-950 shadow-sm outline-none focus:border-slate-600 focus:ring-2 focus:ring-slate-300"
      />
    </label>
  );
}

export function AuthSubmit({ children }: { children: ReactNode }) {
  return (
    <button
      type="submit"
      className="w-full rounded-md bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-offset-2"
    >
      {children}
    </button>
  );
}

export function AuthNotice({ error, success }: { error?: string; success?: string }) {
  if (error && errorMessages[error]) {
    return <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-800">{errorMessages[error]}</p>;
  }

  if (success && successMessages[success]) {
    return <p role="status" className="rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-800">{successMessages[success]}</p>;
  }

  return null;
}

export function AuthQueryNotice({ searchParams }: { searchParams: AuthSearchParams }) {
  return (
    <Suspense fallback={null}>
      <ResolvedAuthQueryNotice searchParams={searchParams} />
    </Suspense>
  );
}

async function ResolvedAuthQueryNotice({ searchParams }: { searchParams: AuthSearchParams }) {
  const params = await searchParams;
  return <AuthNotice error={queryValue(params, "error")} success={queryValue(params, "success")} />;
}

export function queryValue(
  params: Record<string, string | string[] | undefined>,
  name: string,
) {
  const value = params[name];
  return Array.isArray(value) ? value[0] : value;
}
