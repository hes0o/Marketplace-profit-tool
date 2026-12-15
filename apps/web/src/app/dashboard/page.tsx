import { Suspense } from "react";
import { redirect } from "next/navigation";
import { logOut } from "@/app/auth/actions";
import { AuthNotice, queryValue, type AuthSearchParams } from "@/app/auth/auth-ui";
import { createClient } from "@/lib/supabase/server";

type PageProps = {
  searchParams: AuthSearchParams;
};

export default function DashboardPage({ searchParams }: PageProps) {
  return (
    <Suspense fallback={
      <main role="status" className="mx-auto flex min-h-screen w-full max-w-3xl items-center px-6 py-12 text-slate-600">
        Hesap bilgisi yükleniyor…
      </main>
    }>
      <DashboardContent searchParams={searchParams} />
    </Suspense>
  );
}

async function DashboardContent({ searchParams }: PageProps) {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) redirect("/login");

  const params = await searchParams;
  const email = data.user.email ?? "";

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-3xl flex-col gap-6 px-6 py-12 text-slate-900">
      <AuthNotice error={queryValue(params, "error")} />
      <h1 className="text-3xl font-semibold">Hoş geldin, {email}</h1>
      <form action={logOut}>
        <button
          type="submit"
          className="rounded-md bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-500 focus:ring-offset-2"
        >
          Oturumu kapat
        </button>
      </form>
    </main>
  );
}
