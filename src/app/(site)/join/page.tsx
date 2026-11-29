import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { JoinApplicationForm } from "@/components/join/JoinApplicationForm";
import { getCurrentProfile, getCurrentUser } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Join GDG on Campus SECE",
  description:
    "Apply to become an active member of Google Developer Groups on Campus at Sri Eshwar College of Engineering.",
};

export const dynamic = "force-dynamic";

export default async function JoinPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login?next=/join");
  }

  const profile = await getCurrentProfile();

  return (
    <JoinApplicationForm
      defaultFullName={profile?.full_name ?? user.email?.split("@")[0] ?? ""}
      verifiedEmail={profile?.email ?? user.email ?? ""}
      defaultDepartment={profile?.department}
      defaultYear={profile?.academic_year}
    />
  );
}
