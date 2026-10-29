import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/admin/auth-forms";
import { isSupabaseConfigured } from "@/lib/env";
import { AuthCard } from "../auth-card";

export const metadata: Metadata = { title: "Sign in" };

async function LoginContent({ searchParams }: { searchParams: PageProps<"/admin/login">["searchParams"] }) {
  const params = await searchParams;
  const next = typeof params.next === "string" ? params.next : undefined;
  const notice =
    params.error === "access"
      ? "That account doesn't have admin access."
      : params.error === "link"
        ? "That link is invalid or has expired. Please try again."
        : undefined;
  return <LoginForm next={next} notice={notice} />;
}

export default function LoginPage(props: PageProps<"/admin/login">) {
  if (!isSupabaseConfigured()) {
    return (
      <AuthCard title="Almost there!" description="The admin portal needs a Supabase project.">
        <ol className="list-decimal space-y-2 pl-5 text-sm text-muted">
          <li>Create a Supabase project and run the SQL files in supabase/migrations.</li>
          <li>Copy .env.example to .env.local and add your Supabase URL and keys.</li>
          <li>Create your admin user in Supabase, then run npm run make-admin -- you@example.com.</li>
        </ol>
        <p className="mt-4 text-sm">Full steps are in the README.</p>
      </AuthCard>
    );
  }
  return (
    <AuthCard title="Welcome back" description="Sign in to manage products, prices and settings.">
      <Suspense fallback={<div className="h-64" aria-hidden />}>
        <LoginContent searchParams={props.searchParams} />
      </Suspense>
    </AuthCard>
  );
}
