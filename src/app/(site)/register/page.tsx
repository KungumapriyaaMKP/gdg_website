import type { Metadata } from "next";
import { StudentRegisterForm } from "@/components/auth/StudentRegisterForm";

export const metadata: Metadata = {
  title: "Student Registration",
  description:
    "Create your GDG on Campus SECE student profile using your official @sece.ac.in email.",
};

interface RegisterPageProps {
  searchParams: Promise<{ next?: string }>;
}

export default async function RegisterPage({ searchParams }: RegisterPageProps) {
  const params = await searchParams;
  return <StudentRegisterForm nextPath={params.next} />;
}
