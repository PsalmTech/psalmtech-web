import { Suspense } from "react";
import { redirect } from "next/navigation";
import AuthForm from "@/components/AuthForm";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Create account — PsalmTech Academy" };

export default async function SignupPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (user) { const { next } = await searchParams; redirect(next?.startsWith("/") ? next : "/portal"); }
  return <Suspense><AuthForm mode="signup" /></Suspense>;
}
