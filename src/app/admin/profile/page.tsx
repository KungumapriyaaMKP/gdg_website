import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentProfile, getCurrentUser } from "@/lib/auth/session";
import { AdminProfileManager } from "@/components/admin/AdminProfileManager";

export const metadata: Metadata = {
  title: "Admin Profile | Admin",
};

export default async function AdminProfilePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");

  return <AdminProfileManager profile={profile} />;
}
