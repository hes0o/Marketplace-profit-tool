import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const protectedPaths = ["/dashboard", "/orders", "/products", "/settings"];
const authPaths = ["/login", "/signup"];

function isPath(pathname: string, path: string) {
  return pathname === path || pathname.startsWith(`${path}/`);
}

function copyResponseState(source: NextResponse, target: NextResponse) {
  for (const cookie of source.cookies.getAll()) {
    target.cookies.set(cookie);
  }

  source.headers.forEach((value, key) => {
    if (key.toLowerCase() !== "location" && key.toLowerCase() !== "set-cookie") {
      target.headers.set(key, value);
    }
  });
}

function redirectWithResponse(request: NextRequest, response: NextResponse, pathname: string, error?: string) {
  const url = request.nextUrl.clone();
  url.pathname = pathname;
  url.search = "";
  if (error) {
    url.searchParams.set("error", error);
  }

  const redirectResponse = NextResponse.redirect(url);
  copyResponseState(response, redirectResponse);
  return redirectResponse;
}

export async function updateSession(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const isProtectedPath = protectedPaths.some((path) => isPath(pathname, path));
  const hasSupabaseConfig = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );

  let response = NextResponse.next({ request });

  if (!hasSupabaseConfig) {
    return isProtectedPath
      ? redirectWithResponse(request, response, "/login", "configuration")
      : response;
  }

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          for (const { name, value } of cookiesToSet) {
            request.cookies.set(name, value);
          }

          response = NextResponse.next({ request });
          for (const { name, value, options } of cookiesToSet) {
            response.cookies.set(name, value, options);
          }
          for (const [key, value] of Object.entries(headers)) {
            response.headers.set(key, value);
          }
        },
      },
    },
  );

  let isAuthenticated = false;
  try {
    const { data, error } = await supabase.auth.getClaims();
    isAuthenticated = !error && Boolean(data?.claims?.sub);
  } catch {
    isAuthenticated = false;
  }

  const code = request.nextUrl.searchParams.get("code");
  if (code) {
    let exchangeFailed = false;
    try {
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      exchangeFailed = Boolean(error);
    } catch {
      exchangeFailed = true;
    }

    if (exchangeFailed) {
      const isResetPath = pathname === "/reset-password";
      return redirectWithResponse(
        request,
        response,
        isResetPath ? "/forgot-password" : "/login",
        isResetPath ? "reset_link_invalid" : "confirmation_failed",
      );
    }

    const url = request.nextUrl.clone();
    url.searchParams.delete("code");
    const redirectResponse = NextResponse.redirect(url);
    copyResponseState(response, redirectResponse);
    return redirectResponse;
  }

  if (isProtectedPath && !isAuthenticated) {
    return redirectWithResponse(request, response, "/login");
  }

  if (isAuthenticated && authPaths.some((path) => isPath(pathname, path))) {
    return redirectWithResponse(request, response, "/dashboard");
  }

  if (isProtectedPath) {
    response.headers.set("Cache-Control", "private, no-store, max-age=0");
  }

  return response;
}
