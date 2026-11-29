import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { StudentLoginForm } from "@/components/auth/StudentLoginForm";
import { getAuthContext } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Sign In",
  description:
    "Sign in with your @sece.ac.in college email to access GDG on Campus SECE events, live sessions, and student portal.",
};

interface LoginPageProps {
  searchParams: Promise<{ next?: string; error?: string }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const [params, auth] = await Promise.all([searchParams, getAuthContext()]);

  if (auth.user && auth.profile) {
    redirect(auth.isStaff ? "/admin/dashboard" : "/dashboard");
  }

  return <StudentLoginForm nextPath={params.next} initialError={params.error} />;
}
