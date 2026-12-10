"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

type AuthErrorLike = { code?: string; message: string };

function readText(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

function readEmail(formData: FormData) {
  const email = readText(formData, "email").trim();
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : null;
}

function hasSupabaseConfig() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}

function siteUrl() {
  return (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, "");
}

function signUpError(error: AuthErrorLike) {
  if (error.code === "user_already_exists" || /already registered/i.test(error.message)) {
    return "email_registered";
  }
  if (error.code === "weak_password") {
    return "password_too_short";
  }
  return "signup_failed";
}

function loginError(error: AuthErrorLike) {
  if (error.code === "email_not_confirmed") {
    return "email_not_confirmed";
  }
  if (error.code === "invalid_credentials") {
    return "credentials_invalid";
  }
  return "login_failed";
}

export async function signUp(formData: FormData) {
  const email = readEmail(formData);
  const password = readText(formData, "password");
  const repeatedPassword = readText(formData, "repeatPassword");

  if (!email) redirect("/signup?error=invalid_email");
  if (password !== repeatedPassword) redirect("/signup?error=password_mismatch");
  if (password.length < 8) redirect("/signup?error=password_too_short");
  if (!hasSupabaseConfig()) redirect("/signup?error=configuration");

  const supabase = await createClient().catch(() => redirect("/signup?error=signup_failed"));
  const result = await supabase.auth.signUp({
    email,
    password,
    options: { emailRedirectTo: `${siteUrl()}/dashboard` },
  }).catch(() => redirect("/signup?error=signup_failed"));

  if (result.error) redirect(`/signup?error=${signUpError(result.error)}`);
  if (result.data.session) redirect("/dashboard");
  redirect("/signup?success=signup_sent");
}

export async function logIn(formData: FormData) {
  const email = readEmail(formData);
  const password = readText(formData, "password");

  if (!email) redirect("/login?error=invalid_email");
  if (!password) redirect("/login?error=credentials_invalid");
  if (!hasSupabaseConfig()) redirect("/login?error=configuration");

  const supabase = await createClient().catch(() => redirect("/login?error=login_failed"));
  const result = await supabase.auth.signInWithPassword({ email, password })
    .catch(() => redirect("/login?error=login_failed"));

  if (result.error) redirect(`/login?error=${loginError(result.error)}`);
  redirect("/dashboard");
}

export async function requestPasswordReset(formData: FormData) {
  const email = readEmail(formData);
  if (!email) redirect("/forgot-password?error=invalid_email");
  if (!hasSupabaseConfig()) redirect("/forgot-password?error=configuration");

  const supabase = await createClient().catch(() => redirect("/forgot-password?error=reset_request_failed"));
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${siteUrl()}/reset-password`,
  }).catch(() => redirect("/forgot-password?error=reset_request_failed"));

  if (error) redirect("/forgot-password?error=reset_request_failed");
  redirect("/forgot-password?success=reset_sent");
}

export async function updatePassword(formData: FormData) {
  const password = readText(formData, "password");
  const repeatedPassword = readText(formData, "repeatPassword");

  if (password !== repeatedPassword) redirect("/reset-password?error=password_mismatch");
  if (password.length < 8) redirect("/reset-password?error=password_too_short");
  if (!hasSupabaseConfig()) redirect("/forgot-password?error=configuration");

  const supabase = await createClient().catch(() => redirect("/reset-password?error=password_update_failed"));
  const currentUser = await supabase.auth.getUser().catch(() => redirect("/forgot-password?error=reset_link_invalid"));

  if (currentUser.error || !currentUser.data.user) {
    redirect("/forgot-password?error=reset_link_invalid");
  }

  const result = await supabase.auth.updateUser({ password })
    .catch(() => redirect("/reset-password?error=password_update_failed"));

  if (result.error) {
    redirect(result.error.code === "weak_password"
      ? "/reset-password?error=password_too_short"
      : "/reset-password?error=password_update_failed");
  }

  redirect("/login?success=password_updated");
}

export async function logOut() {
  if (!hasSupabaseConfig()) redirect("/login?error=configuration");

  const supabase = await createClient().catch(() => redirect("/dashboard?error=logout_failed"));
  let failed = false;
  try {
    const { error } = await supabase.auth.signOut();
    failed = Boolean(error);
  } catch {
    failed = true;
  }

  if (failed) redirect("/dashboard?error=logout_failed");
  redirect("/login?success=logged_out");
}
