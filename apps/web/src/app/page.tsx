import { hello } from "@mpt/shared";
import { Suspense } from "react";
import { getConnectionStatus } from "@/lib/supabase/server";

const supabaseStatusMessage = {
  connected: "Supabase connected",
  unavailable: "Supabase unavailable",
  unconfigured: "Supabase setup required",
};

async function SupabaseStatus() {
  const status = await getConnectionStatus();

  return <p>{supabaseStatusMessage[status]}</p>;
}

export default function Home() {
  return (
    <main>
      <h1>{hello()}</h1>
      <Suspense fallback={<p>Checking Supabase connection…</p>}>
        <SupabaseStatus />
      </Suspense>
    </main>
  );
}
