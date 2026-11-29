import type { Metadata } from "next";
import { StudentLoginForm } from "@/components/auth/StudentLoginForm";

export const metadata: Metadata = {
  title: "Sign In",
  description:
    "Sign in with your @sece.ac.in college email to access GDG on Campus SECE events, live sessions, and student portal.",
};

interface LoginPageProps {
  searchParams: Promise<{ next?: string; error?: string }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  return <StudentLoginForm nextPath={params.next} initialError={params.error} />;
}
