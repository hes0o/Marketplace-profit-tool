import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const publicKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export async function createClient() {
  if (!url || !publicKey) {
    throw new Error("Set the Supabase URL and public key in apps/web/.env.local.");
  }

  const cookieStore = await cookies();

  return createServerClient(url, publicKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Server Components can read cookies. Cookie writes require a Server Action or Route Handler.
        }
      },
    },
  });
}

export async function getConnectionStatus() {
  if (!url || !publicKey) {
    return "unconfigured";
  }

  try {
    const response = await fetch(new URL("/auth/v1/health", url), {
      headers: { apikey: publicKey },
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(3000),
    });

    return response.ok ? "connected" : "unavailable";
  } catch {
    return "unavailable";
  }
}
